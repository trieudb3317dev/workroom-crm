import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogEntity } from '../../database/entities';
import { Module } from '@nestjs/common';
import { AuditController } from './audit.controller';
import { AuthModule } from '../auth/auth.module';

@Module({ imports: [AuthModule, TypeOrmModule.forFeature([AuditLogEntity])], controllers: [AuditController] })
export class AuditModule {}
