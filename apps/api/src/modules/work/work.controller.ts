import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { WorkService } from './work.service';

@ApiTags('Workspace resources')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('work')
export class WorkController {
  constructor(private readonly work: WorkService) {}

  @Get(':resource')
  list(@Param('resource') resource: string, @CurrentUser() user: AuthenticatedUser, @Query() query: any) {
    return this.work.list(resource, user, query);
  }

  @Post(':resource')
  create(@Param('resource') resource: string, @CurrentUser() user: AuthenticatedUser, @Body() body: any) {
    return this.work.create(resource, user, body);
  }

  @Get(':resource/:id')
  get(@Param('resource') resource: string, @Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.work.get(resource, id, user);
  }

  @Patch(':resource/:id')
  update(@Param('resource') resource: string, @Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() body: any) {
    return this.work.update(resource, id, user, body);
  }

  @Delete(':resource/:id')
  archive(@Param('resource') resource: string, @Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.work.archive(resource, id, user);
  }
}
