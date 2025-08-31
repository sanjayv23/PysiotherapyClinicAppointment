import * as nodeCrypto from 'crypto';

// make Node's crypto available globally (for libs like @nestjs/typeorm)
(globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
<<<<<<< HEAD
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist : true,
      forbidNonWhitelisted: true,
      transform: true
    })
  )
  await app.listen(process.env.PORT ?? 3000);
=======
	const app = await NestFactory.create(AppModule);
	await app.listen(process.env.PORT ?? 3000);
>>>>>>> origin/sabari_dev
}
bootstrap();
