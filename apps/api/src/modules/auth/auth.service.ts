import { ConflictException, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DataSource,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async issueSession(user: any, organization: any, role: string) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      organizationId: organization.id,
      role
    });
    const refreshToken = randomBytes(48).toString('hex');
    const days = this.config.get<number>('REFRESH_TOKEN_TTL_DAYS', 30);
    await this.db.query(
      `INSERT INTO refresh_sessions(user_id, organization_id, token_hash, expires_at)
       VALUES ($1,$2,$3, now() + ($4 || ' days')::interval)`,
      [user.id, organization.id, this.hashToken(refreshToken), String(days)]
    );
    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, fullName: user.full_name },
      organization: { id: organization.id, name: organization.name, slug: organization.slug, role }
    };
  }

  async register(input: { email: string; password: string; fullName: string; organizationName: string }) {
    const email = input.email.toLowerCase().trim();
    const existing = await this.db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.length) throw new ConflictException('An account with this email already exists');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const slugBase = input.organizationName.toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160) || 'workspace';
    const queryRunner = this.db.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const [user] = await queryRunner.query(
        `INSERT INTO users(email,password_hash,full_name) VALUES($1,$2,$3)
         RETURNING id,email,full_name`,
        [email, passwordHash, input.fullName.trim()]
      );
      const slug = `${slugBase}-${user.id.slice(0, 8)}`;
      const [organization] = await queryRunner.query(
        `INSERT INTO organizations(name,slug,created_by) VALUES($1,$2,$3)
         RETURNING id,name,slug`,
        [input.organizationName.trim(), slug, user.id]
      );
      await queryRunner.query(
        `INSERT INTO organization_memberships(organization_id,user_id,role,status)
         VALUES($1,$2,'owner','active')`,
        [organization.id, user.id]
      );
      await queryRunner.commitTransaction();
      return await this.issueSession(user, organization, 'owner');
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async login(input: { email: string; password: string }) {
    const rows = await this.db.query(
      `SELECT u.id,u.email,u.full_name,u.password_hash,m.role,o.id AS organization_id,
              o.name AS organization_name,o.slug AS organization_slug
       FROM users u
       JOIN organization_memberships m ON m.user_id=u.id AND m.status='active'
       JOIN organizations o ON o.id=m.organization_id
       WHERE u.email=$1 AND u.is_active=true
       ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, m.created_at
       LIMIT 1`,
      [input.email.toLowerCase().trim()]
    );
    const row = rows[0];
    if (!row || !(await bcrypt.compare(input.password, row.password_hash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueSession(
      { id: row.id, email: row.email, full_name: row.full_name },
      { id: row.organization_id, name: row.organization_name, slug: row.organization_slug },
      row.role
    );
  }

  async refresh(token: string) {
    if (!token) throw new UnauthorizedException('Refresh session required');
    const hash = this.hashToken(token);
    const rows = await this.db.query(
      `SELECT s.id,s.user_id,s.organization_id,u.id,u.email,u.full_name,o.name,o.slug,m.role
       FROM refresh_sessions s
       JOIN users u ON u.id=s.user_id
       JOIN organizations o ON o.id=s.organization_id
       JOIN organization_memberships m ON m.user_id=u.id AND m.organization_id=o.id AND m.status='active'
       WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>now() AND u.is_active=true`,
      [hash]
    );
    const row = rows[0];
    if (!row) throw new UnauthorizedException('Refresh token is invalid or expired');

    // Atomic one-time rotation: only one concurrent request can revoke this session.
    const revoked = await this.db.query(
      `UPDATE refresh_sessions SET revoked_at=now()
       WHERE id=$1 AND revoked_at IS NULL AND expires_at>now()
       RETURNING id`,
      [row.id]
    );
    if (!revoked.length) throw new UnauthorizedException('Refresh token has already been used');
    return this.issueSession(
      { id: row.user_id, email: row.email, full_name: row.full_name },
      { id: row.organization_id, name: row.name, slug: row.slug },
      row.role
    );
  }

  async logout(token?: string) {
    if (token) {
      await this.db.query(
        'UPDATE refresh_sessions SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL',
        [this.hashToken(token)]
      );
    }
    return { success: true };
  }

  async listOrganizations(userId: string) {
    return this.db.query(
      `SELECT o.id,o.name,o.slug,m.role,m.status
       FROM organization_memberships m JOIN organizations o ON o.id=m.organization_id
       WHERE m.user_id=$1 AND m.status='active' ORDER BY o.name`,
      [userId]
    );
  }

  async switchOrganization(userId: string, organizationId: string) {
    const rows = await this.db.query(
      `SELECT u.id,u.email,u.full_name,o.id AS organization_id,o.name,o.slug,m.role
       FROM users u JOIN organization_memberships m ON m.user_id=u.id
       JOIN organizations o ON o.id=m.organization_id
       WHERE u.id=$1 AND o.id=$2 AND m.status='active' AND u.is_active=true`,
      [userId, organizationId]
    );
    const row = rows[0];
    if (!row) throw new ForbiddenException('You are not an active member of this organization');
    return this.issueSession(
      { id: row.id, email: row.email, full_name: row.full_name },
      { id: row.organization_id, name: row.name, slug: row.slug },
      row.role
    );
  }
}
