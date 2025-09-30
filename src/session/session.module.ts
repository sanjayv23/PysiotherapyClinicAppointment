import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SessionService } from './session.service';
import { SessionCleanupService } from './session-cleanup.service';
import { Session } from './entities/session.entity';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Module({
	imports: [
		TypeOrmModule.forFeature([Session]),
		JwtModule.registerAsync({
			imports: [ConfigModule],
			useFactory: async (configService: ConfigService) => ({
				secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
				signOptions: {
					expiresIn: configService.getOrThrow('JWT_EXPIRES_IN') || '24h',
				},
			}),
			inject: [ConfigService],
		}),
	],
	providers: [SessionService, SessionCleanupService],
	exports: [SessionService],
})
export class SessionModule {}
