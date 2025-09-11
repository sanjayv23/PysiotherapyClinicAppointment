import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SessionService } from './session.service';
import { SessionCleanupService } from './session-cleanup.service';
import { Session } from './entities/session.entity';

@Module({
	imports: [
		TypeOrmModule.forFeature([Session]),
		JwtModule.registerAsync({
			imports: [ConfigModule],
			useFactory: async (configService: ConfigService) => ({
				secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
				signOptions: {
					expiresIn: '24h',
				},
			}),
			inject: [ConfigService],
		}),
	],
	providers: [SessionService, SessionCleanupService],
	exports: [SessionService],
})
export class SessionModule {}
