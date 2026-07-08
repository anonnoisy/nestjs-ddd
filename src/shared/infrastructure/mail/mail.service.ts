import { Inject, Injectable } from '@nestjs/common';
import { convert } from 'html-to-text';
import { ConfigService } from '../config/config.service';
import { HandlebarsTemplateRenderer } from './handlebars-template-renderer';
import { MAIL_TRANSPORTER } from './mail.tokens';
import type {
  MailAddress,
  MailTransporter,
  SendMailInput,
  SendTemplateMailInput,
} from './mail.types';

@Injectable()
export class MailService {
  constructor(
    @Inject(MAIL_TRANSPORTER) private readonly transporter: MailTransporter,
    private readonly config: ConfigService,
    private readonly renderer: HandlebarsTemplateRenderer,
  ) {}

  async sendMail(input: SendMailInput): Promise<void> {
    await this.transporter.sendMail({
      from: input.from ?? this.defaultFrom,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text ?? (input.html ? this.toText(input.html) : undefined),
    });
  }

  async sendTemplate<TContext extends Record<string, unknown>>(
    input: SendTemplateMailInput<TContext>,
  ): Promise<void> {
    const html = await this.renderer.render({
      templatePath: input.templatePath,
      layoutPath: input.layoutPath,
      context: input.context,
    });

    await this.sendMail({
      to: input.to,
      from: input.from,
      subject: input.subject,
      html,
      text: input.text,
    });
  }

  private get defaultFrom(): MailAddress {
    const address = this.config.mailFromAddress;

    if (!address) {
      throw new Error('MAIL_FROM_ADDRESS is required');
    }

    return {
      name: this.config.mailFromName,
      address,
    };
  }

  private toText(html: string): string {
    return convert(html, {
      wordwrap: 120,
    });
  }
}
