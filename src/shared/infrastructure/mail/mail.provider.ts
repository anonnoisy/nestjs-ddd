import { Provider } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '../config/config.service';
import { MAIL_TRANSPORTER } from './mail.tokens';
import type { MailTransporter } from './mail.types';

export const mailTransporterProvider: Provider = {
  provide: MAIL_TRANSPORTER,
  inject: [ConfigService],
  useFactory: (config: ConfigService): MailTransporter => {
    return nodemailer.createTransport({
      host: config.mailSmtpHost ?? 'localhost',
      port: config.mailSmtpPort,
      secure: config.mailSmtpSecure,
      auth:
        config.mailSmtpUser && config.mailSmtpPassword
          ? {
              user: config.mailSmtpUser,
              pass: config.mailSmtpPassword,
            }
          : undefined,
    });
  },
};
