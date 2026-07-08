import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { HandlebarsTemplateRenderer } from './handlebars-template-renderer';

describe('HandlebarsTemplateRenderer', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'mail-template-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('renders a template with context', async () => {
    const templatePath = join(dir, 'verify-email.hbs');
    await writeFile(templatePath, '<p>Hello {{name}}</p>');

    const renderer = new HandlebarsTemplateRenderer();

    const html = await renderer.render({
      templatePath,
      context: {
        name: 'Rifky',
      },
    });

    expect(html).toBe('<p>Hello Rifky</p>');
  });

  it('renders a template inside a layout', async () => {
    const templatePath = join(dir, 'content.hbs');
    const layoutPath = join(dir, 'layout.hbs');
    await writeFile(templatePath, '<p>Hello {{name}}</p>');
    await writeFile(layoutPath, '<main>{{{body}}}</main>');

    const renderer = new HandlebarsTemplateRenderer();

    const html = await renderer.render({
      templatePath,
      layoutPath,
      context: {
        name: 'Rifky',
      },
    });

    expect(html).toBe('<main><p>Hello Rifky</p></main>');
  });
});
