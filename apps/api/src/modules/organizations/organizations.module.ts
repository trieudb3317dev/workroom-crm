import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationEntity, OrganizationMembershipEntity, OrganizationInvitationEntity, UserEntity } from '../../database/entities';
import { Module } from '@nestjs/common';
import { OrganizationsController } from './organizations.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([OrganizationEntity, OrganizationMembershipEntity, OrganizationInvitationEntity, UserEntity])],
  controllers: [OrganizationsController]
})
export class OrganizationsModule {}
