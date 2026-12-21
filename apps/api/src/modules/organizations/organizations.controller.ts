import { Body, Controller, ForbiddenException, Get, Param, Post, UseGuards, ConflictException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, createHash } from 'node:crypto';
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
import { IsNull, MoreThan, Repository } from 'typeorm';
import {
  OrganizationInvitationEntity,
  OrganizationMembershipEntity,
  UserEntity
} from '../../database/entities';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/auth.types';

class InviteMemberDto {
  @IsEmail() email!: string;
  @IsIn(['admin', 'manager', 'member', 'guest']) role!: 'admin' | 'manager' | 'member' | 'guest';
}

class AcceptInvitationDto {
  @IsString() @MinLength(32) token!: string;
}

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(
    @InjectRepository(OrganizationMembershipEntity) private readonly memberships: Repository<OrganizationMembershipEntity>,
    @InjectRepository(OrganizationInvitationEntity) private readonly invitations: Repository<OrganizationInvitationEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>
  ) {}

  @Get(':organizationId/members')
  async members(@Param('organizationId') organizationId: string, @CurrentUser() user: AuthenticatedUser) {
    if (organizationId !== user.organizationId) throw new ForbiddenException('Organization context mismatch');

    const memberships = await this.memberships.find({
      where: { organizationId, status: 'active' },
      order: { createdAt: 'ASC' }
    });
    if (memberships.length === 0) return [];

    const users = await this.users.findBy(memberships.map((membership) => ({ id: membership.userId })));
    const usersById = new Map(users.map((item) => [item.id, item]));
    return memberships.flatMap((membership) => {
      const member = usersById.get(membership.userId);
      return member ? [{
        id: member.id,
        email: member.email,
        fullName: member.fullName,
        role: membership.role,
        status: membership.status,
        joinedAt: membership.createdAt
      }] : [];
    });
  }

  @Post('invitations/accept')
  async acceptInvitation(@CurrentUser() user: AuthenticatedUser, @Body() dto: AcceptInvitationDto) {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    return this.invitations.manager.transaction(async (manager) => {
      const invitationRepo = manager.getRepository(OrganizationInvitationEntity);
      const membershipRepo = manager.getRepository(OrganizationMembershipEntity);
      const invitation = await invitationRepo.findOne({
        where: {
          tokenHash,
          acceptedAt: IsNull(),
          expiresAt: MoreThan(new Date())
        },
        lock: { mode: 'pessimistic_write' }
      });
      if (!invitation || invitation.email.toLowerCase() !== user.email.toLowerCase()) {
        throw new ForbiddenException('Invitation is invalid, expired, or belongs to another email');
      }

      let membership = await membershipRepo.findOneBy({
        organizationId: invitation.organizationId,
        userId: user.sub
      });
      if (membership) {
        membership.role = invitation.role;
        membership.status = 'active';
      } else {
        membership = membershipRepo.create({
          organizationId: invitation.organizationId,
          userId: user.sub,
          role: invitation.role,
          status: 'active'
        });
      }
      await membershipRepo.save(membership);
      invitation.acceptedAt = new Date();
      await invitationRepo.save(invitation);
      return { accepted: true, organizationId: invitation.organizationId, role: invitation.role };
    });
  }

  @Post(':organizationId/invitations')
  async invite(
    @Param('organizationId') organizationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: InviteMemberDto
  ) {
    if (organizationId !== user.organizationId) throw new ForbiddenException('Organization context mismatch');
    if (!['owner', 'admin'].includes(user.role)) throw new ForbiddenException('Only owners and admins can invite members');

    const email = dto.email.toLowerCase().trim();
    const existing = await this.invitations.findOne({
      where: { organizationId, email, acceptedAt: IsNull(), expiresAt: MoreThan(new Date()) }
    });
    if (existing) throw new ConflictException('An active invitation already exists for this email');

    const token = randomBytes(32).toString('hex');
    const invitation = await this.invitations.save(this.invitations.create({
      organizationId,
      email,
      role: dto.role,
      tokenHash: createHash('sha256').update(token).digest('hex'),
      invitedBy: user.sub,
      expiresAt: new Date(Date.now() + 7 * 86400000)
    }));

    // Development only: connect an email provider before exposing invitation tokens publicly.
    return {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
      invitationToken: token
    };
  }
}
