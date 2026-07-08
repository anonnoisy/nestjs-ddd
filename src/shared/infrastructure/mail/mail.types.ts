import type { Transporter } from 'nodemailer';

export type MailTransporter = Transporter;

export interface MailAddress {
  name?: string;
  address: string;
}

export interface SendMailInput {
  to: string | string[] | MailAddress | MailAddress[];
  subject: string;
  html?: string;
  text?: string;
  from?: string | MailAddress;
}

export interface SendTemplateMailInput<
  TContext extends Record<string, unknown>,
> extends Omit<SendMailInput, 'html' | 'text'> {
  templatePath: string;
  context: TContext;
  layoutPath?: string;
  text?: string;
}
