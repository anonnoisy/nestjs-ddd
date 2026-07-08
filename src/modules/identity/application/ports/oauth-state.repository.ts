import { OAuthProvider } from '../../infrastructure/oauth/oauth-provider.types';
import { OAuthStateRecord } from '../types/identity.types';

export interface CreateOAuthStateInput {
  provider: OAuthProvider;
  stateHash: string;
  codeVerifierHash?: string;
  redirectUri: string;
  returnTo?: string;
  expiresAt: Date;
}

export interface ConsumeOAuthStateInput {
  id: string;
  consumedAt: Date;
}

export interface OAuthStateRepository {
  create(input: CreateOAuthStateInput): Promise<OAuthStateRecord>;
  findActiveByStateHash(stateHash: string): Promise<OAuthStateRecord | null>;
  consume(input: ConsumeOAuthStateInput): Promise<void>;
}
