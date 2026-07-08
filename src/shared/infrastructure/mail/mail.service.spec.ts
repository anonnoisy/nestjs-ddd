import { ConfigService } from '../config/config.service';
import { HandlebarsTemplateRenderer } from './handlebars-template-renderer';
import { MailService } from './mail.service';
import type { MailTransporter } from './mail.types';

describe('MailService', () => {
  const sendMail = jest.fn();
  const render = jest.fn();
  const transporter = {
    sendMail,
  } as unknown as jest.Mocked<MailTransporter>;
  const config = {
    mailFromName: 'WMS',
    mailFromAddress: 'no-reply@example.com',
  } as ConfigService;
  const renderer = {
    render,
  } as unknown as jest.Mocked<HandlebarsTemplateRenderer>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('sends a plain mail with the default sender', async () => {
    const service = new MailService(transporter, config, renderer);

    await service.sendMail({
      to: 'user@example.com',
      subject: 'Welcome',
      html: '<p>Hello</p>',
    });

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: {
          name: 'WMS',
          address: 'no-reply@example.com',
        },
        to: 'user@example.com',
        subject: 'Welcome',
        html: '<p>Hello</p>',
      }),
    );
  });

  it('renders and sends a template mail', async () => {
    render.mockResolvedValueOnce('<p>Hello Rifky</p>');
    const service = new MailService(transporter, config, renderer);

    await service.sendTemplate({
      to: 'user@example.com',
      subject: 'Verify Email',
      templatePath: 'verify-email.hbs',
      context: {
        name: 'Rifky',
      },
    });

    expect(render).toHaveBeenCalledWith({
      templatePath: 'verify-email.hbs',
      layoutPath: undefined,
      context: {
        name: 'Rifky',
      },
    });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        html: '<p>Hello Rifky</p>',
      }),
    );
  });
});
