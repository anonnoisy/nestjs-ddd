import { randomBytes } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '../../../../shared/infrastructure/config/config.service';
import { TOKEN_HASHER } from '../ports/identity-port.tokens';
import { TokenHasher } from '../ports/token-hasher';

export interface CreateAccessTokenInput {
  userId: string;
  email: string;
  permissionCodes: string[];
}

export interface AccessTokenClaims {
  sub: string;
  email: string;
  permissionCodes: string[];
}

export interface GeneratedAccessToken {
  token: string;
  expiresAt: Date;
}

export interface GeneratedRefreshToken {
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

@Injectable()
export class AuthTokenService {
  constructor(
    private readonly config: ConfigService,
    @Inject(TOKEN_HASHER) private readonly tokenHasher: TokenHasher,
  ) {}

  createAccessToken(input: CreateAccessTokenInput): GeneratedAccessToken {
    const expiresAt = this.resolveExpiresAt(this.config.accessTokenTtlSeconds);
    const claims: AccessTokenClaims = {
      sub: input.userId,
      email: input.email,
      permissionCodes: input.permissionCodes,
    };
    const token = jwt.sign(claims, this.config.accessTokenSecret, {
      algorithm: 'HS256',
      expiresIn: this.config.accessTokenTtlSeconds,
    });

    return {
      token,
      expiresAt,
    };
  }

  verifyAccessToken(token: string): AccessTokenClaims {
    const decoded = jwt.verify(token, this.config.accessTokenSecret);

    if (!this.isAccessTokenClaims(decoded)) {
      throw new Error('Access token payload is invalid');
    }

    return {
      sub: decoded.sub,
      email: decoded.email,
      permissionCodes: decoded.permissionCodes,
    };
  }

  async createRefreshToken(): Promise<GeneratedRefreshToken> {
    const token = randomBytes(48).toString('base64url');

    return {
      token,
      tokenHash: await this.tokenHasher.hash(token),
      expiresAt: this.resolveExpiresAt(this.config.refreshTokenTtlSeconds),
    };
  }

  hashRefreshToken(token: string): Promise<string> {
    return this.tokenHasher.hash(token);
  }

  private resolveExpiresAt(ttlSeconds: number): Date {
    return new Date(Date.now() + ttlSeconds * 1000);
  }

  private isAccessTokenClaims(value: unknown): value is AccessTokenClaims {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const claims = value as Record<string, unknown>;

    return (
      typeof claims.sub === 'string' &&
      typeof claims.email === 'string' &&
      Array.isArray(claims.permissionCodes) &&
      claims.permissionCodes.every((code) => typeof code === 'string')
    );
  }
}
