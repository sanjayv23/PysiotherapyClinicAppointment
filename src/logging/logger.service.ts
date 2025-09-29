import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import * as path from 'path';
import * as fs from 'fs';

export interface LogContext {
	userId?: string;
	sessionId?: string;
	requestId?: string;
	ip?: string;
	userAgent?: string;
	method?: string;
	url?: string;
	statusCode?: number;
	responseTime?: number;
	[key: string]: any;
}

@Injectable()
export class LoggerService implements NestLoggerService {
	private readonly logger: winston.Logger;
	private readonly isDevelopment: boolean;

	constructor(private readonly configService: ConfigService) {
		this.isDevelopment = process.env.NODE_ENV !== 'production';
		this.logger = this.createWinstonLogger();
	}

	private createWinstonLogger(): winston.Logger {
		const logDir = this.configService.get('LOG_DIR', 'logs');

		// Ensure log directory exists
		if (!fs.existsSync(logDir)) {
			fs.mkdirSync(logDir, { recursive: true });
		}

		const transports: winston.transport[] = [];

		// Console transport
		if (this.isDevelopment) {
			transports.push(
				new winston.transports.Console({
					format: winston.format.combine(
						winston.format.timestamp(),
						winston.format.colorize(),
						winston.format.printf(
							({ timestamp, level, message, context, ...meta }) => {
								let log = `${timestamp} [${level}] ${message}`;
								if (context) log += ` [${context}]`;
								if (Object.keys(meta).length) log += ` ${JSON.stringify(meta)}`;
								return log;
							},
						),
					),
				}),
			);
		}

		// File transports with daily rotation
		const fileFormat = winston.format.combine(
			winston.format.timestamp(),
			winston.format.errors({ stack: true }),
			winston.format.json(),
		);

		// General application logs
		transports.push(
			new DailyRotateFile({
				filename: path.join(logDir, 'application-%DATE%.log'),
				datePattern: 'YYYY-MM-DD',
				maxFiles: '30d',
				maxSize: '20m',
				format: fileFormat,
				level: 'info',
			}),
		);

		// Error logs
		transports.push(
			new DailyRotateFile({
				filename: path.join(logDir, 'error-%DATE%.log'),
				datePattern: 'YYYY-MM-DD',
				maxFiles: '30d',
				maxSize: '20m',
				format: fileFormat,
				level: 'error',
			}),
		);

		// Authentication logs
		transports.push(
			new DailyRotateFile({
				filename: path.join(logDir, 'auth-%DATE%.log'),
				datePattern: 'YYYY-MM-DD',
				maxFiles: '30d',
				maxSize: '20m',
				format: fileFormat,
				level: 'info',
			}),
		);

		// Database logs
		transports.push(
			new DailyRotateFile({
				filename: path.join(logDir, 'database-%DATE%.log'),
				datePattern: 'YYYY-MM-DD',
				maxFiles: '30d',
				maxSize: '20m',
				format: fileFormat,
				level: 'debug',
			}),
		);

		// Communication logs (email, SMS, etc.)
		transports.push(
			new DailyRotateFile({
				filename: path.join(logDir, 'communication-%DATE%.log'),
				datePattern: 'YYYY-MM-DD',
				maxFiles: '30d',
				maxSize: '20m',
				format: fileFormat,
				level: 'info',
			}),
		);

		return winston.createLogger({
			level: this.configService.get('LOG_LEVEL', 'info'),
			transports,
			exitOnError: false,
		});
	}

	// NestJS Logger interface methods
	log(message: string, context?: string): void {
		this.info(message, { context });
	}

	error(message: string, trace?: string, context?: string): void {
		this.logError(message, { context, trace });
	}

	warn(message: string, context?: string): void {
		this.warning(message, { context });
	}

	debug(message: string, context?: string): void {
		this.logDebug(message, { context });
	}

	verbose(message: string, context?: string): void {
		this.logVerbose(message, { context });
	}

	// Custom logging methods with context
	info(message: string, context: LogContext = {}): void {
		this.logger.info(message, context);
	}

	warning(message: string, context: LogContext = {}): void {
		this.logger.warn(message, context);
	}

	logError(message: string, context: LogContext = {}): void {
		this.logger.error(message, context);
	}

	logDebug(message: string, context: LogContext = {}): void {
		this.logger.debug(message, context);
	}

	logVerbose(message: string, context: LogContext = {}): void {
		this.logger.verbose(message, context);
	}

	// Specialized logging methods
	logAuth(message: string, context: LogContext = {}): void {
		this.logger.info(message, { ...context, category: 'auth' });
	}

	logDatabase(message: string, context: LogContext = {}): void {
		this.logger.debug(message, { ...context, category: 'database' });
	}

	logCommunication(message: string, context: LogContext = {}): void {
		this.logger.info(message, { ...context, category: 'communication' });
	}

	logApiRequest(
		method: string,
		url: string,
		statusCode: number,
		responseTime: number,
		context: LogContext = {},
	): void {
		this.logger.info(`${method} ${url} ${statusCode} - ${responseTime}ms`, {
			...context,
			category: 'api',
			method,
			url,
			statusCode,
			responseTime,
		});
	}

	logBusinessEvent(
		event: string,
		entity: string,
		entityId: string,
		context: LogContext = {},
	): void {
		this.logger.info(`${event}: ${entity}`, {
			...context,
			category: 'business',
			event,
			entity,
			entityId,
		});
	}

	logSecurityEvent(
		event: string,
		severity: 'low' | 'medium' | 'high' | 'critical',
		context: LogContext = {},
	): void {
		const logLevel =
			severity === 'critical' || severity === 'high' ? 'error' : 'warn';
		this.logger[logLevel](`Security Event: ${event}`, {
			...context,
			category: 'security',
			event,
			severity,
		});
	}
}
