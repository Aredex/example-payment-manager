import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@chiper-inc/logging-chiper';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart'; // Importar el plugin multipart
import { Logger as NestLogger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  const configService = app.get(ConfigService);

  // initialize the chiper logger
  const loggingChiperProjectId = configService.get<string>('config.loggingChiper.projectId')!;

  const loggingChiperService = configService.get<string>('config.loggingChiper.service')!;

  // Inicializar el logger correctamente
  Logger.init({
    projectId: loggingChiperProjectId,
    service: loggingChiperService,
    version: '0.0.1',
  });

  // Validación global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Seguridad con helmet para Fastify
  await app.register(helmet);

  // CORS robusto
  await app.register(cors);

  // Registrar el plugin multipart para manejar formularios con archivos
  await app.register(multipart, {
    limits: {
      fileSize: 50 * 1024 * 1024, // 10MB límite por archivo
    },
  });

  app.enableShutdownHooks();

  const port = configService.get<number>('PORT', 3000);
  const env = configService.get<string>('config.environment');

  // Swagger solo en desarrollo
  if (env !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('NestJS Microservice')
      .setDescription('Microservice API with best practices')
      .setVersion('1.0')
      .addTag('images')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port, '0.0.0.0', () => {
    const message = `🚀 app listening at [${port}] in [${env}]`;

    NestLogger.log(`🚀 Application is running on: http://localhost:${port}`);

    if (process.env.NODE_ENV !== 'production') {
      NestLogger.log(`📚 Swagger docs available at: http://localhost:${port}/api/docs`);
    }

    if (env === 'production') {
      // Usar el logger correctamente
      Logger.getInstance().log({
        message,
        stt: 'chiper',
        context: 'main.ts',
        functionName: 'bootstrap',
      });
    }
  });
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
