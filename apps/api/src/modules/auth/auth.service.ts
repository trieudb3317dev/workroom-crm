import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { Repository, IsNull, MoreThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
  OrganizationEntity,
  OrganizationMembershipEntity,
  RefreshSessionEntity,
  UserEntity
} from '../../database/entities';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(OrganizationEntity) private readonly organizations: Repository<OrganizationEntity>,
    @InjectRepository(OrganizationMembershipEntity) private readonly memberships: Repository<OrganizationMembershipEntity>,
    @InjectRepository(RefreshSessionEntity) private readonly sessions: Repository<RefreshSessionEntity>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async issueSession(user: UserEntity, organization: OrganizationEntity, role: string) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      organizationId: organization.id,
      role
    });
    const refreshToken = randomBytes(48).toString('hex');
    const days = Number(this.config.get('REFRESH_TOKEN_TTL_DAYS', 30));
    await this.sessions.save(this.sessions.create({
      userId: user.id,
      organizationId: organization.id,
      tokenHash: this.hashToken(refreshToken),
      expiresAt: new Date(Date.now() + days * 86400000)
    }));
    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, fullName: user.fullName },
      organization: { id: organization.id, name: organization.name, slug: organization.slug, role }
    };
  }

  async register(input: { email: string; password: string; fullName: string; organizationName: string }) {
    const email = input.email.toLowerCase().trim();
    if (await this.users.exist({ where: { email } })) {
      throw new ConflictException('An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(input.password, 12);
    const slugBase = input.organizationName.toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160) || 'workspace';

    const result = await this.users.manager.transaction(async (manager) => {
      const users = manager.getRepository(UserEntity);
      const organizations = manager.getRepository(OrganizationEntity);
      const memberships = manager.getRepository(OrganizationMembershipEntity);

      const user = await users.save(users.create({
        email,
        passwordHash,
        fullName: input.fullName.trim(),
        isActive: true
      }));
      const organization = await organizations.save(organizations.create({
        name: input.organizationName.trim(),
        slug: `${slugBase}-${user.id.slice(0, 8)}`,
        createdBy: user.id
      }));
      await memberships.save(memberships.create({
        organizationId: organization.id,
        userId: user.id,
        role: 'owner',
        status: 'active'
      }));
      return { user, organization };
    });

    return this.issueSession(result.user, result.organization, 'owner');
  }

  async login(input: { email: string; password: string }) {
    const user = await this.users.findOne({
      where: { email: input.email.toLowerCase().trim(), isActive: true }
    });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const memberships = await this.memberships.find({
      where: { userId: user.id, status: 'active' },
      order: { createdAt: 'ASC' }
    });
    const priority = ['owner', 'admin'];
    memberships.sort((a, b) => {
      const ai = priority.indexOf(a.role);
      const bi = priority.indexOf(b.role);
      return (ai < 0 ? 2 : ai) - (bi < 0 ? 2 : bi);
    });
    const membership = memberships[0];
    if (!membership) throw new UnauthorizedException('No active organization membership');

    const organization = await this.organizations.findOneBy({ id: membership.organizationId });
    if (!organization) throw new UnauthorizedException('Organization is unavailable');
    return this.issueSession(user, organization, membership.role);
  }

  async refresh(token: string) {
    if (!token) throw new UnauthorizedException('Refresh session required');
    const session = await this.sessions.findOne({
      where: { tokenHash: this.hashToken(token), revokedAt: IsNull(), expiresAt: MoreThan(new Date()) }
    });
    if (!session) throw new UnauthorizedException('Refresh token is invalid or expired');

    const revoked = await this.sessions.update(
      { id: session.id, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
      { revokedAt: new Date() }
    );
    if (!revoked.affected) throw new UnauthorizedException('Refresh token has already been used');

    const [user, organization, membership] = await Promise.all([
      this.users.findOneBy({ id: session.userId, isActive: true }),
      this.organizations.findOneBy({ id: session.organizationId }),
      this.memberships.findOneBy({ userId: session.userId, organizationId: session.organizationId, status: 'active' })
    ]);
    if (!user || !organization || !membership) throw new UnauthorizedException('Refresh session is no longer valid');
    return this.issueSession(user, organization, membership.role);
  }

  async logout(token?: string) {
    if (token) {
      await this.sessions.update(
        { tokenHash: this.hashToken(token), revokedAt: IsNull() },
        { revokedAt: new Date() }
      );
    }
    return { success: true };
  }

  async listOrganizations(userId: string) {
    const memberships = await this.memberships.find({
      where: { userId, status: 'active' },
      order: { createdAt: 'ASC' }
    });
    if (memberships.length === 0) return [];

    const organizations = await this.organizations.findBy(
      memberships.map((membership) => ({ id: membership.organizationId }))
    );
    const byId = new Map(organizations.map((organization) => [organization.id, organization]));
    return memberships
      .map((membership) => {
        const organization = byId.get(membership.organizationId);
        return organization ? {
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          role: membership.role,
          status: membership.status
        } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async switchOrganization(userId: string, organizationId: string) {
    const membership = await this.memberships.findOne({
      where: { userId, organizationId, status: 'active' }
    });
    if (!membership) throw new ForbiddenException('You are not an active member of this organization');

    const [user, organization] = await Promise.all([
      this.users.findOneBy({ id: userId, isActive: true }),
      this.organizations.findOneBy({ id: organizationId })
    ]);
    if (!user || !organization) throw new ForbiddenException('Organization membership is unavailable');
    return this.issueSession(user, organization, membership.role);
  }
}
