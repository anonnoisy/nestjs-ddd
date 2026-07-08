import { Body, Controller, Post, Get, Req, UseGuards } from '@nestjs/common';
import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { LoginWithPasswordUseCase } from '../../application/use-cases/login-with-password.use-case';
import { RefreshAuthTokenUseCase } from '../../application/use-cases/refresh-auth-token.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { AuthProfile } from '../../application/types/identity.types';
import {
  AuthHttpResponse,
  toAuthHttpResponse,
  toUserHttpResponse,
  UserHttpResponse,
} from './auth-response.mapper';
import { LoginWithPasswordDto } from './dto/login-with-password.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshAuthTokenDto } from './dto/refresh-auth-token.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { AuthenticatedRequest } from './authenticated-request';
import { AccessTokenGuard } from './guards/access-token.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUserUseCase,
    private readonly loginWithPassword: LoginWithPasswordUseCase,
    private readonly refreshAuthToken: RefreshAuthTokenUseCase,
    private readonly logout: LogoutUseCase,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterUserDto): Promise<UserHttpResponse> {
    const user = await this.registerUser.execute({
      type: body.type,
      name: body.name,
      email: body.email,
      password: body.password,
    });

    return toUserHttpResponse(user);
  }

  @Post('login')
  async login(@Body() body: LoginWithPasswordDto): Promise<AuthHttpResponse> {
    const result = await this.loginWithPassword.execute({
      email: body.email,
      password: body.password,
    });

    return toAuthHttpResponse(result);
  }

  @Post('refresh')
  async refresh(@Body() body: RefreshAuthTokenDto): Promise<AuthHttpResponse> {
    const result = await this.refreshAuthToken.execute({
      refreshToken: body.refreshToken,
    });

    return toAuthHttpResponse(result);
  }

  @UseGuards(AccessTokenGuard)
  @Post('logout')
  async logoutSession(
    @Body() body: LogoutDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<{ success: true }> {
    await this.logout.execute({
      userId: request.auth.userId,
      refreshTokenFamilyId: body.refreshTokenFamilyId,
    });

    return { success: true };
  }

  @UseGuards(AccessTokenGuard)
  @Get('me')
  me(@Req() request: AuthenticatedRequest): AuthProfile {
    return request.auth;
  }
}
