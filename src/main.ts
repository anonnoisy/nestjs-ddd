import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import compression from '@fastify/compress';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { ConfigService } from './shared/infrastructure/config/config.service';
import { ResponseEnvelopeInterceptor } from './shared/interfaces/http/response/response-envelope.interceptor';
import { createValidationException } from './shared/interfaces/http/validation/create-validation-exception';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  const config = app.get(ConfigService);

  await app.register(compression);
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: createValidationException,
    }),
  );

  const swgConfig = new DocumentBuilder()
    .setTitle('Cats example')
    .setDescription('The cats API description')
    .setVersion('1.0')
    .addTag('cats')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, swgConfig);
  SwaggerModule.setup('docs', app, documentFactory, {
    jsonDocumentUrl: 'openapi.json',
  });

  app.use(
    '/reference',
    apiReference({ content: documentFactory, withFastify: true }),
  );

  await app.listen(config.port, '0.0.0.0');
}

void bootstrap();
