import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, SwitchOrganizationDto } from './auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { AuthenticatedUser } from './auth.types';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private cookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/api/v1/auth',
      maxAge: Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 30) * 86400000
    };
  }

  private response(result: any, res: any) {
    res.cookie('workroom_refresh', result.refreshToken, this.cookieOptions());
    const { refreshToken, ...safe } = result;
    return safe;
  }

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: any) {
    return this.response(await this.auth.register(dto), res);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: any) {
    return this.response(await this.auth.login(dto), res);
  }

  @Post('refresh')
  async refresh(@Req() req: any, @Res({ passthrough: true }) res: any) {
    return this.response(await this.auth.refresh(req.cookies?.workroom_refresh), res);
  }

  @Post('logout')
  async logout(@Req() req: any, @Res({ passthrough: true }) res: any) {
    const result = await this.auth.logout(req.cookies?.workroom_refresh);
    res.clearCookie('workroom_refresh', this.cookieOptions());
    return result;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('organizations')
  organizations(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.listOrganizations(user.sub);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('switch-organization')
  async switchOrganization(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SwitchOrganizationDto,
    @Res({ passthrough: true }) res: any
  ) {
    return this.response(await this.auth.switchOrganization(user.sub, dto.organizationId), res);
  }
}
