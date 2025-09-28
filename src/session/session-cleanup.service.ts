import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SessionService } from './session.service';
import { ConfigService } from '@nestjs/config';
import { interval } from 'rxjs';
@Injectable()
export class SessionCleanupService implements OnModuleInit {
	private readonly logger = new Logger(SessionCleanupService.name);

	constructor(private readonly sessionService: SessionService, 
		private readonly configService: ConfigService) {}

	onModuleInit() {
		const interval = this.configService.getOrThrow('SESSION_CLEANUP_INTERVAL');
		this.logger.log('Session cleanup service initialized');
		// Start cleanup interval (every hour)
		setInterval(() => {
			this.cleanupExpiredSessions();
		}, interval); // 1 hour in milliseconds
	}

	async cleanupExpiredSessions() {
		this.logger.log('Starting session cleanup...');
		try {
			const cleanedCount = await this.sessionService.cleanupExpiredSessions();
			this.logger.log(`Session cleanup completed. Cleaned ${cleanedCount} expired sessions.`);
		} catch (error) {
			this.logger.error('Error during session cleanup:', error);
		}
	}
}
