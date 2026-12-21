import { Controller, ForbiddenException, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from '../../database/entities';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Audit logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit-logs')
export class AuditController {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditLogs: Repository<AuditLogEntity>
  ) {}

  @Get()
  async list(@CurrentUser() user: AuthenticatedUser, @Query('limit') rawLimit?: string) {
    if (!['owner', 'admin'].includes(user.role)) {
      throw new ForbiddenException('Only owners and admins can view audit history');
    }
    const limit = Math.min(Math.max(Number(rawLimit ?? 50) || 50, 1), 100);
    return this.auditLogs.find({
      where: { organizationId: user.organizationId },
      order: { createdAt: 'DESC' },
      take: limit
    });
  }
}
