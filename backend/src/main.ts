import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { env } from './config/env';
import { configure } from './setup';

async function bootstrap() {
  const cfg = env(); // fails fast on bad env
  const app = await NestFactory.create(AppModule);
  configure(app);
  app.enableCors({ origin: cfg.CORS_ORIGIN.split(','), credentials: true });
  const doc = SwaggerModule.createDocument(
    app,
    new DocumentBuilder().setTitle('3Riq API').setDescription('Quality. Defined. Prices are whole EGP.').setVersion('1.0').addBearerAuth().build(),
  );
  SwaggerModule.setup('api/docs', app, doc);
  await app.listen(cfg.PORT, '0.0.0.0');
  console.log(`3Riq API on http://localhost:${cfg.PORT}/api  (docs: /api/docs)`);
}
bootstrap();
