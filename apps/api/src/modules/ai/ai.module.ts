import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { DealsEntity, ProjectsEntity, TasksEntity } from '../../database/entities';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([TasksEntity, DealsEntity, ProjectsEntity])],
  controllers: [AiController],
  providers: [AiService]
})
export class AiModule {}
