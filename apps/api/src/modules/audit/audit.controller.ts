import { Controller, ForbiddenException, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Audit logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly db: DataSource) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser, @Query('limit') rawLimit?: string) {
    if (!['owner', 'admin'].includes(user.role)) throw new ForbiddenException('Only owners and admins can view audit history');
    const limit = Math.min(Math.max(Number(rawLimit ?? 50) || 50, 1), 100);
    return this.db.query(
      `SELECT id,actor_id AS "actorId",action,resource,resource_id AS "resourceId",metadata,created_at AS "createdAt"
       FROM audit_logs WHERE organization_id=$1 ORDER BY created_at DESC LIMIT $2`,
      [user.organizationId, limit]
    );
  }
}
