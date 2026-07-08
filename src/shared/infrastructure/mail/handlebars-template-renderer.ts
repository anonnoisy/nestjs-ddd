import { Injectable } from '@nestjs/common';
import Handlebars from 'handlebars';
import { readFile } from 'node:fs/promises';

interface RenderTemplateInput<TContext extends Record<string, unknown>> {
  templatePath: string;
  context: TContext;
  layoutPath?: string;
}

@Injectable()
export class HandlebarsTemplateRenderer {
  async render<TContext extends Record<string, unknown>>(
    input: RenderTemplateInput<TContext>,
  ): Promise<string> {
    const content = await this.renderFile(input.templatePath, input.context);

    if (!input.layoutPath) {
      return content;
    }

    return this.renderFile(input.layoutPath, {
      ...input.context,
      body: new Handlebars.SafeString(content),
    });
  }

  private async renderFile<TContext extends Record<string, unknown>>(
    path: string,
    context: TContext,
  ): Promise<string> {
    const template = await readFile(path, 'utf8');
    return Handlebars.compile(template)(context);
  }
}
