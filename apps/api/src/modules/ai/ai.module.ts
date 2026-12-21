import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CompaniesEntity,
  ContactsEntity,
  DealsEntity,
  LeadsEntity,
  ProjectsEntity,
  SupportTicketsEntity,
  TasksEntity
} from '../../database/entities';
import { AuthModule } from '../auth/auth.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ContactsEntity,
      CompaniesEntity,
      LeadsEntity,
      DealsEntity,
      ProjectsEntity,
      TasksEntity,
      SupportTicketsEntity
    ])
  ],
  controllers: [AiController],
  providers: [AiService]
})
export class AiModule {}
