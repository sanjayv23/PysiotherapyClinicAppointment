import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerService } from 'src/logging/logger.service';

@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useFactory: (
				configService: ConfigService,
				loggerService: LoggerService,
			) => {
				loggerService.logDatabase('Database connection initialization started');

				const databaseUrl = configService.get<string>('DATABASE_URL');
				// Make DB_SYNCHRONIZE optional with sensible defaults
				const synchronizeEnv = configService.get<string>('DB_SYNCHRONIZE');
				const synchronize = synchronizeEnv
					? synchronizeEnv.toLowerCase() === 'true'
					: process.env.NODE_ENV === 'development'; // Default to true in dev, false in prod

				loggerService.logDatabase('Database configuration loaded', {
					usingDatabaseUrl: !!databaseUrl,
					synchronize,
					synchronizeSource: synchronizeEnv ? 'env_var' : 'default',
					nodeEnv: process.env.NODE_ENV,
				});

				if (databaseUrl && process.env.NODE_ENV !== 'development') {
					// Parse URL to log connection details (without sensitive info)
					const url = new URL(databaseUrl);
					const isLocalhost =
						url.hostname === 'localhost' || url.hostname === '127.0.0.1';

					loggerService.logDatabase('Using DATABASE_URL connection', {
						host: url.hostname,
						port: url.port,
						database: url.pathname.substring(1),
						username: url.username,
						ssl: !isLocalhost,
						autoLoadEntities: true,
						synchronize,
						isLocalhost,
					});

					return {
						type: 'postgres',
						url: databaseUrl,
						autoLoadEntities: true,
						synchronize,
						...(isLocalhost
							? {}
							: {
									ssl: {
										rejectUnauthorized: false, // required for cloud Postgres
									},
								}),
						logging:
							process.env.NODE_ENV === 'development'
								? ['query', 'error']
								: ['error'],
					};
				}

				// Use more flexible environment variable handling
				const host = configService.get('POSTGRES_HOST', 'localhost');
				const port = parseInt(configService.get('POSTGRES_PORT', '5432'), 10);
				const database = configService.get(
					'POSTGRES_DB',
					'clinic_appointment_booking',
				);
				const username = configService.get('POSTGRES_USER', 'root');
				const password = configService.get('POSTGRES_PASSWORD', 'root');
				const isLocalhost = host === 'localhost' || host === '127.0.0.1';

				loggerService.logDatabase('Using individual connection parameters', {
					host,
					port,
					database,
					username,
					ssl: !isLocalhost,
					autoLoadEntities: true,
					synchronize,
					isLocalhost,
				});

				// Warn if password is missing
				if (!password) {
					loggerService.warn(
						'POSTGRES_PASSWORD is not set - this may cause connection issues',
					);
				}

				return {
					type: 'postgres',
					host,
					port,
					database,
					username,
					password,
					autoLoadEntities: true,
					synchronize,
					...(isLocalhost
						? {}
						: {
								ssl: {
									rejectUnauthorized: false,
								},
							}),
					logging:
						process.env.NODE_ENV === 'development'
							? ['query', 'error']
							: ['error'],
				};
			},
			inject: [ConfigService, LoggerService],
		}),
	],
	controllers: [],
	providers: [],
})
export class DatabaseModule {}
