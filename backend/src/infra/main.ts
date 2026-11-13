import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EnvService } from './env/env.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PrismaService } from './database/prisma/prisma.service';
import { seedInitialCatalog } from './database/prisma/initial-catalog';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await seedInitialCatalog(app.get(PrismaService));
  const envService = app.get(EnvService);
  app.enableCors({ origin: envService.get('CORS_ORIGINS') ?? true });

  const config = new DocumentBuilder()
    .setTitle('Waste Control API')
    .setDescription('API for controlling food waste')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, () => document);

  const port = envService.get('PORT');

  await app.listen(port);
}
bootstrap();
