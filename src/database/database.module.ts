import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
	imports: [
		TypeOrmModule.forRootAsync({
			useFactory: (configService: ConfigService) => {
				// const databaseUrl = configService.get<string>('DATABASE_URL');
				// console.log('databaseUrl', databaseUrl);
				const databaseUrl = configService.get<string>('DATABASE_URL');
				const synchronizeEnv = configService.get<string>('DB_SYNCHRONIZE');
				const synchronize = synchronizeEnv
					? synchronizeEnv.toLowerCase() === 'true'
					: process.env.NODE_ENV === 'development';
				if (databaseUrl && process.env.NODE_ENV !== 'development') {
					return {
						type: 'postgres',
						url: databaseUrl,
						autoLoadEntities: true,
						synchronize: configService.getOrThrow('DB_SYNCHRONIZE'),
						ssl: {
							rejectUnauthorized: false, // required for Render managed Postgres
						},
					};
				}

				return {
					type: 'postgres',
					host: configService.getOrThrow('POSTGRES_HOST'),
					port: configService.getOrThrow('POSTGRES_PORT'),
					database: configService.getOrThrow('POSTGRES_DB'),
					username: configService.getOrThrow('POSTGRES_USER'),
					password: configService.getOrThrow('POSTGRES_PASSWORD'),
					autoLoadEntities: true,
					synchronize: configService.getOrThrow('DB_SYNCHRONIZE'),
					ssl: {
						rejectUnauthorized: false,
					},
				};
			},
			inject: [ConfigService],
		}),
	],
	controllers: [],
	providers: [],
})
export class DatabaseModule {}
