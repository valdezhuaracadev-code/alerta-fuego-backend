import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Alerta Fuego API')
    .setDescription('Backend para reportes de incendios')
    .setVersion('1.0')
    .addTag('fires')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);
  app.use('/uploads', express.static('uploads'));
  await app.listen(3000);
}
bootstrap();