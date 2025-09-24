/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-base-to-string */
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
import express from 'express';

import cookieParser from 'cookie-parser';
import { Request, Response } from 'express';
import bodyParser from 'body-parser';
import { LoggerService } from './logging/logger.service';

let cachedServer;

async function createNestServer() {
	let loggerService: LoggerService | null = null;

	// Early environment variables debugging
	console.log('\n=== ENVIRONMENT VARIABLES DEBUG ===');
	console.log('NODE_ENV:', process.env.NODE_ENV);
	console.log(
		'ALLOWED_ORIGINS (raw):',
		JSON.stringify(process.env.ALLOWED_ORIGINS),
	);
	console.log('ALLOWED_ORIGINS (exists):', 'ALLOWED_ORIGINS' in process.env);
	console.log('ALLOWED_ORIGINS (truthy):', !!process.env.ALLOWED_ORIGINS);
	console.log(
		'ALLOWED_ORIGINS (length):',
		process.env.ALLOWED_ORIGINS?.length || 0,
	);
	console.log('=== END ENV DEBUG ===\n');

	try {
		const expressApp = express();
		expressApp.use(cookieParser());
		expressApp.use(bodyParser.urlencoded({ extended: false }));

		const app = await NestFactory.create<NestExpressApplication>(
			AppModule,
			new ExpressAdapter(expressApp),
		);

		// Get logger service from the app context
		loggerService = app.get(LoggerService);

		loggerService?.info('Application initialization started', {
			nodeEnv: process.env.NODE_ENV,
			nodeVersion: process.version,
			platform: process.platform,
			architecture: process.arch,
		});

		app.set('trust proxy', 1);

		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true,
				transformOptions: { enableImplicitConversion: true },
			}),
		);

		app.use(cookieParser());

		// Read CORS origins from environment variable with detailed logging
		const corsOriginsEnv =
			process.env.ALLOWED_ORIGINS || 'http://localhost:3000';

		// Log raw environment variable value (even before logger service is ready)
		console.log('🔍 CORS Origins Debug Info:');
		console.log('- Raw ALLOWED_ORIGINS env var:', process.env.ALLOWED_ORIGINS);
		console.log('- ALLOWED_ORIGINS exists?', !!process.env.ALLOWED_ORIGINS);
		console.log('- Final corsOriginsEnv value:', corsOriginsEnv);

		const corsOrigins = corsOriginsEnv
			.split(',')
			.map((origin) => origin.trim());

		console.log('- Parsed corsOrigins array:', corsOrigins);
		console.log('- Number of origins:', corsOrigins.length);

		app.enableCors({
			origin: corsOrigins,
			credentials: true,
			methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
			allowedHeaders: ['Content-Type', 'Authorization'],
		});

		// Enhanced logging with logger service
		loggerService?.info('CORS configuration applied', {
			allowedOrigins: corsOrigins,
			rawAllowedOriginsEnv: process.env.ALLOWED_ORIGINS,
			corsOriginsEnvUsed: corsOriginsEnv,
			numberOfOrigins: corsOrigins.length,
			credentials: true,
		});

		await app.init();

		loggerService?.info('NestJS application initialized successfully', {
			validationPipe: 'enabled',
			cors: 'enabled',
			trustProxy: 'enabled',
		});

		return { expressApp, loggerService: loggerService! };
	} catch (error) {
		if (loggerService) {
			loggerService.logError('Failed to create NestJS server', {
				error: error.message,
				stack: error.stack,
			});
		} else {
			console.error('Failed to create NestJS server:', error);
		}
		throw error;
	}
}

export default async function handler(req: Request, res: Response) {
	if (!cachedServer) {
		const { expressApp } = await createNestServer();
		cachedServer = expressApp;
	}
	return cachedServer(req, res);
}

// Start server for both development and production
if (process.env.NODE_ENV !== 'production') {
	createNestServer().then(({ expressApp, loggerService }) => {
		const port = 3001;

		expressApp.listen(port, () => {
			loggerService.info('Development server started successfully', {
				port,
				url: `http://localhost:${port}`,
				environment: 'development',
			});
			console.log('🚀 Server running on http://localhost:3001');
		});

		// Handle graceful shutdown
		process.on('SIGTERM', () => {
			loggerService.info('SIGTERM received, shutting down gracefully');
			process.exit(0);
		});

		process.on('SIGINT', () => {
			loggerService.info('SIGINT received, shutting down gracefully');
			process.exit(0);
		});
	});
} else {
	// Production server startup
	createNestServer().then(({ expressApp, loggerService }) => {
		const port = parseInt(process.env.PORT || '3001', 10);

		expressApp.listen(port, '0.0.0.0', () => {
			loggerService.info('Production server started successfully', {
				port,
				host: '0.0.0.0',
				environment: 'production',
				nodeEnv: process.env.NODE_ENV,
			});
			console.log(`🚀 Production server running on port ${port}`);
		});

		// Handle graceful shutdown
		process.on('SIGTERM', () => {
			loggerService.info('SIGTERM received, shutting down gracefully');
			process.exit(0);
		});

		process.on('SIGINT', () => {
			loggerService.info('SIGINT received, shutting down gracefully');
			process.exit(0);
		});

		// Handle uncaught exceptions
		process.on('uncaughtException', (error) => {
			loggerService.logError('Uncaught exception', {
				error: error.message,
				stack: error.stack,
			});
			process.exit(1);
		});

		process.on('unhandledRejection', (reason, promise) => {
			loggerService.logError('Unhandled promise rejection', {
				reason: String(reason),
				promise: String(promise),
			});
			process.exit(1);
		});
	});
}
