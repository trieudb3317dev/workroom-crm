import { Body, Controller, Get, Param, Post, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { randomBytes, createHash } from 'node:crypto';
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/auth.types';

class InviteMemberDto {
  @IsEmail() email!: string;
  @IsIn(['admin','manager','member','guest']) role!: 'admin'|'manager'|'member'|'guest';
}

class AcceptInvitationDto {
  @IsString() @MinLength(32) token!: string;
}

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly db: DataSource) {}

  @Get(':organizationId/members')
  async members(@Param('organizationId') organizationId: string, @CurrentUser() user: AuthenticatedUser) {
    if (organizationId !== user.organizationId) throw new ForbiddenException('Organization context mismatch');
    return this.db.query(
      `SELECT u.id,u.email,u.full_name AS "fullName",m.role,m.status,m.created_at AS "joinedAt"
       FROM organization_memberships m JOIN users u ON u.id=m.user_id
       WHERE m.organization_id=$1 AND m.status='active' ORDER BY m.created_at`,
      [user.organizationId]
    );
  }

  @Post('invitations/accept')
  async acceptInvitation(@CurrentUser() user: AuthenticatedUser, @Body() dto: AcceptInvitationDto) {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    return this.db.transaction(async (manager) => {
      const invitations = await manager.query(
        `SELECT id,organization_id,email,role FROM organization_invitations
         WHERE token_hash=$1 AND accepted_at IS NULL AND expires_at>now() FOR UPDATE`,
        [tokenHash]
      );
      const invitation = invitations[0];
      if (!invitation || invitation.email.toLowerCase() !== user.email.toLowerCase()) {
        throw new ForbiddenException('Invitation is invalid, expired, or belongs to another email');
      }
      await manager.query(
        `INSERT INTO organization_memberships(organization_id,user_id,role,status)
         VALUES($1,$2,$3,'active')
         ON CONFLICT (organization_id,user_id) DO UPDATE SET role=EXCLUDED.role,status='active'`,
        [invitation.organization_id,user.sub,invitation.role]
      );
      await manager.query('UPDATE organization_invitations SET accepted_at=now() WHERE id=$1', [invitation.id]);
      return { accepted: true, organizationId: invitation.organization_id, role: invitation.role };
    });
  }

  @Post(':organizationId/invitations')
  async invite(
    @Param('organizationId') organizationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: InviteMemberDto
  ) {
    if (organizationId !== user.organizationId) throw new ForbiddenException('Organization context mismatch');
    if (!['owner','admin'].includes(user.role)) throw new ForbiddenException('Only owners and admins can invite members');
    const token = randomBytes(32).toString('hex');
    const hash = createHash('sha256').update(token).digest('hex');
    const rows = await this.db.query(
      `INSERT INTO organization_invitations(organization_id,email,role,token_hash,invited_by,expires_at)
       VALUES($1,$2,$3,$4,$5,now()+interval '7 days')
       RETURNING id,email,role,expires_at AS "expiresAt"`,
      [organizationId,dto.email.toLowerCase(),dto.role,hash,user.sub]
    );
    // Token is returned for local development. A production email delivery flow must be connected before public launch.
    return { ...rows[0], invitationToken: token };
  }
}
