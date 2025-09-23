import * as nodeCrypto from 'crypto';
// polyfills.ts
// import { randomUUID } from "crypto";
// (global as any).crypto = { randomUUID };

// make Node's crypto available globally (for libs like @nestjs/typeorm)
(globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import {
	ExpressAdapter,
	type NestExpressApplication,
} from '@nestjs/platform-express';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import express from 'express';

import cookieParser from 'cookie-parser';
import { Request, Response } from 'express';
import bodyParser from 'body-parser';

let cachedServer;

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

export default async function handler(req: Request, res: Response) {
	if (!cachedServer) {
		cachedServer = await createNestServer();
	}
	return cachedServer(req, res);
}

// Start server for both development and production
if (process.env.NODE_ENV !== 'production') {
	createNestServer().then((app) => {
		app.listen(3001, () => {
			console.log('🚀 Server running on http://localhost:3001');
		});
	});
} else {
	// Production server startup
	createNestServer().then((app) => {
		const port = parseInt(process.env.PORT || '3001', 10);
		app.listen(port, '0.0.0.0', () => {
			console.log(`🚀 Production server running on port ${port}`);
		});
	});
}
