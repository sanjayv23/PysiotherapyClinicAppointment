import * as nodeCrypto from 'crypto';
// polyfills.ts
// import { randomUUID } from "crypto";
// (global as any).crypto = { randomUUID };

// make Node's crypto available globally (for libs like @nestjs/typeorm)

//(globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import {
  ExpressAdapter,
  NestExpressApplication,
} from '@nestjs/platform-express';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import express from 'express';

import cookieParser from 'cookie-parser';
import { Request, Response } from 'express';
import bodyParser from 'body-parser';

let cachedServer: any;

async function createNestServer() {
	const expressApp = express();
	expressApp.use(cookieParser());
	expressApp.use(bodyParser.urlencoded({ extended: false }));
	const app = await NestFactory.create<NestExpressApplication>(
		AppModule,
		new ExpressAdapter(expressApp),
	);
	app.set('trust proxy', 1);
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
			transformOptions: { enableImplicitConversion: true },
		}),
	);
	// app.use(bodyParser.urlencoded({ extended: false }));
	app.use(cookieParser());
	app.enableCors({
		origin: [
			'https://clinic-appointment-booking-frontend.onrender.com',"http://localhost:3000"
		],
		credentials: true,
		methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	});
	await app.init();
	return expressApp;
}

// serverless handler (used only in Vercel/Prod)
export default async function handler(req: Request, res: Response) {
  if (!cachedServer) {
    cachedServer = await createNestServer();
  }
  return cachedServer(req, res);
}

// 🚀 Local dev bootstrap
if (process.env.NODE_ENV !== 'production') {
	createNestServer().then((app) => {
		app.listen(3000, () => {
			console.log('🚀 Server running on http://localhost:3001');
		});
	});
}
