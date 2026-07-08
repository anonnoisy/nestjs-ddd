import { join } from 'node:path';

const templateRoot = join(
  process.cwd(),
  'src/modules/identity/infrastructure/mail/templates',
);

export const identityMailTemplates = {
  verifyEmail: join(templateRoot, 'verify-email.hbs'),
  resetPassword: join(templateRoot, 'reset-password.hbs'),
};
