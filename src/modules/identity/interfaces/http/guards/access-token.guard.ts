import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GetAuthProfileUseCase } from '../../../application/use-cases/get-auth-profile.use-case';
import { AuthTokenService } from '../../../application/services/auth-token.service';
import { AuthenticatedRequest, AuthRequest } from '../authenticated-request';

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly authTokens: AuthTokenService,
    private readonly getAuthProfile: GetAuthProfileUseCase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = this.extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const claims = this.authTokens.verifyAccessToken(token);
      const profile = await this.getAuthProfile.execute({
        userId: claims.sub,
      });

      (request as AuthenticatedRequest).auth = profile;

      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }

  private extractBearerToken(authorization: string | undefined): string | null {
    if (!authorization) {
      return null;
    }

    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return null;
    }

    return token;
  }
}
