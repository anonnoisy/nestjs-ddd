import { AuthProfile } from '../../application/types/identity.types';

export interface AuthRequest {
  headers: {
    authorization?: string;
  };
}

export interface AuthenticatedRequest extends AuthRequest {
  auth: AuthProfile;
}
