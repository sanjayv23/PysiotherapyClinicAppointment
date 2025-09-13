import * as nodeCrypto from 'crypto';

// make Node's crypto available globally (for libs like @nestjs/typeorm)

//(globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter, type NestExpressApplication } from '@nestjs/platform-express';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import express from "express"

const server = express()
async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule,  new ExpressAdapter(server));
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
	app.enableCors();
	await app.init();

}
bootstrap();
export default server;