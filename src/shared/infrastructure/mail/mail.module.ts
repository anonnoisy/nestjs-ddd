import { Global, Module } from '@nestjs/common';
import { HandlebarsTemplateRenderer } from './handlebars-template-renderer';
import { mailTransporterProvider } from './mail.provider';
import { MailService } from './mail.service';
import { MAIL_TRANSPORTER } from './mail.tokens';

@Global()
@Module({
  providers: [mailTransporterProvider, HandlebarsTemplateRenderer, MailService],
  exports: [MAIL_TRANSPORTER, HandlebarsTemplateRenderer, MailService],
})
export class MailModule {}
