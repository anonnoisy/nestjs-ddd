export const SharedErrorCodes = {
  BusinessRuleViolation: 'COMMON.BUSINESS_RULE_VIOLATION',
  Conflict: 'COMMON.CONFLICT',
  Forbidden: 'COMMON.FORBIDDEN',
  NotFound: 'COMMON.NOT_FOUND',
  Unauthorized: 'COMMON.UNAUTHORIZED',
  ValidationFailed: 'COMMON.VALIDATION_FAILED',
} as const;

export type SharedErrorCode =
  (typeof SharedErrorCodes)[keyof typeof SharedErrorCodes];
