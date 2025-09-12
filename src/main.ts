import * as nodeCrypto from 'crypto';

// make Node's crypto available globally (for libs like @nestjs/typeorm)
// (globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule);
	//NestExpressApplication → gives you Express-specific features (like .set(), .useStaticAssets(), etc).
	app.set('trust proxy', 1); // for setting the trsut proxy
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
			transformOptions: { enableImplicitConversion: true },
		}),
	);

	app.useBodyParser('json'); 
	await app.listen(process.env.PORT ?? 3000);

	console.log(`🚀 HTTP server running on port ${process.env.PORT ?? 3000}`);
}
bootstrap();
