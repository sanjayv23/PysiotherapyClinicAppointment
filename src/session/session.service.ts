import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './entities/session.entity';
import { User } from 'src/user/entities/user.entity';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class SessionService {
	private readonly logger = new Logger(SessionService.name);

	constructor(
		@InjectRepository(Session)
		private readonly sessionRepository: Repository<Session>,
		private readonly jwtService: JwtService,
	) {}

	async createSession(
		user: User,
		ipAddress?: string,
		userAgent?: string,
	): Promise<{ session: Session; token: string }> {
		// Generate JWT token
		const payload = {
			sub: user.id,
			email: user.email,
			role: user.role,
			sessionId: '', // Will be set after session creation
		};

		// Create session record first
		const expiresAt = new Date();
		expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

		const session = this.sessionRepository.create({
			userId: user.id,
			expiresAt,
			ipAddress,
			userAgent,
			isActive: true,
		});

		// Save session to get the ID
		const savedSession = await this.sessionRepository.save(session);

		// Update payload with session ID and generate token
		payload.sessionId = savedSession.id;
		const token = this.jwtService.sign(payload);

		// Update session with the token
		savedSession.token = token;
		console.log('savedSession', savedSession)
		await this.sessionRepository.save(savedSession);

		this.logger.log(`Session created for user ${user.email} (${savedSession.id})`);

		return { session: savedSession, token };
	}

	async validateSession(token: string): Promise<Session | null> {
		try {
			// Verify JWT token
			const payload = this.jwtService.verify(token);
			
			// Find session in database
			const session = await this.sessionRepository.findOne({
				where: {
					id: payload.sessionId,
					token,
					isActive: true,
				},
				relations: ['user'],
			});

			if (!session) {
				this.logger.warn(`Session not found for token: ${token.substring(0, 20)}...`);
				return null;
			}

			// Check if session is expired
			if (session.expiresAt < new Date()) {
				this.logger.warn(`Session expired for user ${session.user.email}`);
				await this.deactivateSession(session.id);
				return null;
			}

			return session;
		} catch (error) {
			this.logger.error(`Invalid token: ${error.message}`);
			return null;
		}
	}

	async deactivateSession(sessionId: string): Promise<void> {
		await this.sessionRepository.update(sessionId, { isActive: false });
		this.logger.log(`Session deactivated: ${sessionId}`);
	}

	async deactivateAllUserSessions(userId: string): Promise<void> {
		await this.sessionRepository.update(
			{ userId, isActive: true },
			{ isActive: false }
		);
		this.logger.log(`All sessions deactivated for user: ${userId}`);
	}

	async cleanupExpiredSessions(): Promise<number> {
		const result = await this.sessionRepository.update(
			{
				expiresAt: new Date(),
				isActive: true,
			},
			{ isActive: false }
		);
		
		this.logger.log(`Cleaned up ${result.affected} expired sessions`);
		return result.affected || 0;
	}

	async getUserActiveSessions(userId: string): Promise<Session[]> {
		return this.sessionRepository.find({
			where: {
				userId,
				isActive: true,
			},
			order: { createdAt: 'DESC' },
		});
	}
}
