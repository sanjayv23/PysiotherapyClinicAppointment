import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SessionService } from './session.service';

@Injectable()
export class SessionCleanupService implements OnModuleInit {
	private readonly logger = new Logger(SessionCleanupService.name);

	constructor(private readonly sessionService: SessionService) {}

	onModuleInit() {
		this.logger.log('Session cleanup service initialized');
		// Start cleanup interval (every hour)
		setInterval(() => {
			this.cleanupExpiredSessions();
		}, 60 * 60 * 1000); // 1 hour in milliseconds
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
