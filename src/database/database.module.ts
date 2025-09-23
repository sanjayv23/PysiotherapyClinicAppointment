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
				const synchronize = configService.getOrThrow('DB_SYNCHRONIZE');

				loggerService.logDatabase('Database configuration loaded', {
					usingDatabaseUrl: !!databaseUrl,
					synchronize,
					nodeEnv: process.env.NODE_ENV,
				});

				if (databaseUrl) {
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

				const host = configService.getOrThrow('POSTGRES_HOST');
				const port = configService.getOrThrow('POSTGRES_PORT');
				const database = configService.getOrThrow('POSTGRES_DB');
				const username = configService.getOrThrow('POSTGRES_USER');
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

				return {
					type: 'postgres',
					host,
					port,
					database,
					username,
					password: configService.getOrThrow('POSTGRES_PASSWORD'),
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
