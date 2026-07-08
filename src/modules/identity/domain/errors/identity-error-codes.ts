export const IdentityErrorCodes = {
  EmailAlreadyUsed: 'IDENTITY.EMAIL_ALREADY_USED',
  InvalidEmail: 'IDENTITY.INVALID_EMAIL',
  InvalidCredentials: 'IDENTITY.INVALID_CREDENTIALS',
  OAuthAccountAlreadyLinked: 'IDENTITY.OAUTH_ACCOUNT_ALREADY_LINKED',
  OAuthStateInvalid: 'IDENTITY.OAUTH_STATE_INVALID',
  PermissionDenied: 'IDENTITY.PERMISSION_DENIED',
  RefreshTokenInvalid: 'IDENTITY.REFRESH_TOKEN_INVALID',
  UserNotFound: 'IDENTITY.USER_NOT_FOUND',
} as const;

export type IdentityErrorCode =
  (typeof IdentityErrorCodes)[keyof typeof IdentityErrorCodes];
