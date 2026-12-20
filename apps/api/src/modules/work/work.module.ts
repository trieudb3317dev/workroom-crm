import { TypeOrmModule } from '@nestjs/typeorm';
import {
  ContactsEntity,
  CompaniesEntity,
  LeadsEntity,
  DealsEntity,
  PipelinesEntity,
  SalesActivitiesEntity,
  ProjectsEntity,
  TasksEntity,
  MilestonesEntity,
  CommentsEntity,
  MessagesEntity,
  NotificationsEntity,
  ActivityEventsEntity,
  TeamsEntity,
  DocumentsEntity,
  SupportTicketsEntity,
  AutomationsEntity,
  IntegrationsEntity
} from '../../database/entities';
import { Module } from '@nestjs/common';
import { WorkController } from './work.controller';
import { WorkService } from './work.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ContactsEntity,
      CompaniesEntity,
      LeadsEntity,
      DealsEntity,
      PipelinesEntity,
      SalesActivitiesEntity,
      ProjectsEntity,
      TasksEntity,
      MilestonesEntity,
      CommentsEntity,
      MessagesEntity,
      NotificationsEntity,
      ActivityEventsEntity,
      TeamsEntity,
      DocumentsEntity,
      SupportTicketsEntity,
      AutomationsEntity,
      IntegrationsEntity
    ])
  ],
  controllers: [WorkController],
  providers: [WorkService]
})
export class WorkModule {}
