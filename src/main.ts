import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix("/api/v1")
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true
  }))

  const config = new DocumentBuilder()
    .addBearerAuth()
    .build()

  const DocumentFactory = () => SwaggerModule.createDocument(app, config)

  SwaggerModule.setup("swagger", app, DocumentFactory, {
    swaggerOptions: {
      persistAuthorization: true
    }
  })
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
