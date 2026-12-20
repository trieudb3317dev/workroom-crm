import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AskAssistantDto } from './ai.dto';
import { AiService } from './ai.service';

@ApiTags('AI assistant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('assistant')
  ask(@Body() body: AskAssistantDto, @CurrentUser() user: AuthenticatedUser) {
    return this.ai.ask(body.question, user);
  }
}
