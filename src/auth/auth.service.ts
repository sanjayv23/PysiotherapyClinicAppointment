import { Injectable } from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

import { OtpService } from 'src/otp/otp.service';
import { UserService } from 'src/user/user.service';
import { Role } from 'src/user/enum/role.enum';
import { EmailService } from 'src/email/email.service';
import { SessionService } from 'src/session/session.service';
import { User } from 'src/user/entities/user.entity';
import { SmsService } from 'src/sms/sms.service';

@Injectable()
export class AuthService {
	constructor(
		private readonly otpService: OtpService,
		private readonly userService: UserService,
		private readonly emailService: EmailService,

		private readonly sessionService: SessionService,
		private readonly smsService: SmsService,
	) {}

	async requestEmailOtp(email: string) {
		const user = await this.userService.findByEmail(email);
		if (!user || ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
			return false;
		}
		const code = await this.otpService.generateOtp({
			to: email,
			channel: 'email',
		});
		this.emailService.sendMail({
			to: email,
			subject: 'Your OTP Code',
			text: `Your OTP code is ${code}`,
		});

		console.log('OTP Code:', code);
		return true;
	}

	async requestUserEmailOtp(email: string) {
		console.log('email', email);
		const user = await this.userService.findByEmail(email);
		console.log('useris', user);
		if (!user) {
			return false;
		}
		const code = await this.otpService.generateOtp({
			to: email,
			channel: 'email',
		});
		this.emailService.sendMail({
			to: email,
			subject: 'Your OTP Code',
			text: `Your OTP code is ${code}`,
		});

		console.log('OTP Code:', code);
		return true;
	}

	async verifyEmailOtp(email: string, code: string) {
		return this.otpService.verifyOtp({ to: email, channel: 'email', code });
	}

	async requestMobileOtp(phoneNumber: string) {
		const user = await this.userService.findByPhoneNumber(phoneNumber);
		if (!user) {
			return false;
		}
		const code = await this.otpService.generateOtp({
			to: phoneNumber,
			channel: 'sms',
		});

		console.log('Mobile OTP Code:', code);
		return true;
	}

	async requestAdminMobileOtp(phoneNumber: string) {
		const user = await this.userService.findByPhoneNumber(phoneNumber);
		if (!user || ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
			return false;
		}
		const code = await this.otpService.generateOtp({
			to: phoneNumber,
			channel: 'sms',
		});

		console.log('Admin Mobile OTP Code:', code);
		return true;
	}

	async verifyMobileOtp(phoneNumber: string, code: string) {
		return this.otpService.verifyOtp({ to: phoneNumber, channel: 'sms', code });
	}

	async loginWithOtp(
		email: string,
		code: string,
		ipAddress?: string,
		userAgent?: string,
	) {
		const otpResult = await this.verifyEmailOtp(email, code);

		if (!otpResult.data) {
			return {
				success: false,
				message: otpResult.message,
				data: null,
				statusCode: otpResult.statusCode,
			};
		}

		// Get user details
		const user = await this.userService.findByEmail(email);
		if (!user) {
			return {
				success: false,
				message: 'User not found',
				data: null,
				statusCode: 404,
			};
		}

		// Create session
		const { session, token } = await this.sessionService.createSession(
			user,
			ipAddress,
			userAgent,
		);

		return {
			success: true,
			message: 'Login successful',
			data: {
				user: {
					id: user.id,
					name: user.name,
					email: user.email,
					role: user.role,
				},
				token,
				sessionId: session.id,
				expiresAt: session.expiresAt,
			},
			statusCode: 200,
		};
	}

	async loginWithMobileOtp(
		phoneNumber: string,
		code: string,
		ipAddress?: string,
		userAgent?: string,
	) {
		const otpResult = await this.verifyMobileOtp(phoneNumber, code);

		if (!otpResult.data) {
			return {
				success: false,
				message: otpResult.message,
				data: null,
				statusCode: otpResult.statusCode,
			};
		}

		// Get user details
		const user = await this.userService.findByPhoneNumber(phoneNumber);
		if (!user) {
			return {
				success: false,
				message: 'User not found',
				data: null,
				statusCode: 404,
			};
		}

		// Create session
		const { session, token } = await this.sessionService.createSession(
			user,
			ipAddress,
			userAgent,
		);

		return {
			success: true,
			message: 'Login successful',
			data: {
				user: {
					id: user.id,
					name: user.name,
					email: user.email,
					phoneNumber: user.phoneNumber,
					role: user.role,
				},
				token,
				sessionId: session.id,
				expiresAt: session.expiresAt,
			},
			statusCode: 200,
		};
	}

	async logout(sessionId: string) {
		await this.sessionService.deactivateSession(sessionId);
		return {
			success: true,
			message: 'Logout successful',
			data: null,
			statusCode: 200,
		};
	}

	async logoutAllSessions(userId: string) {
		await this.sessionService.deactivateAllUserSessions(userId);
		return {
			success: true,
			message: 'All sessions logged out successfully',
			data: null,
			statusCode: 200,
		};
	}

	// Unified OTP Methods
	async requestUnifiedOtp(
		email?: string,
		phoneNumber?: string,
		isAdmin: boolean = false,
	) {
		const contactType = phoneNumber ? 'sms' : 'email';
		const contactValue = email || phoneNumber;
		console.log('contactValue', contactValue);
		console.log('contacttype', contactType);
		if (!contactValue) {
			return {
				success: false,
				message: 'Either email or phone number must be provided',
				data: null,
				statusCode: 400,
			};
		}

		// Find user by email or phone number
		let user: User | null = null;
		if (contactType === 'email') {
			user = await this.userService.findByEmail(contactValue);
		} else {
			user = await this.userService.findByPhoneNumber(contactValue);
			
		}

		if (!user) {
			return {
				success: false,
				message: 'User not found',
				data: null,
				statusCode: 404,
			};
		}

		// Check admin permissions if required
		if (isAdmin && ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
			return {
				success: false,
				message: 'Access denied. Admin privileges required',
				data: null,
				statusCode: 403,
			};
		}

		try {
			const code = await this.otpService.generateOtp({
				to: contactValue,

				channel: contactType,
			});

			// Send OTP via appropriate channel
			if (contactType === 'email') {
				await this.emailService.sendMail({
					to: contactValue,
					subject: 'Your OTP Code',
					text: `Your OTP code is ${code}`,
				});
			} else {
				// SMS is handled automatically by the OTP service
			}

			console.log(`OTP Code for ${contactType}:`, code);

			return {
				success: true,
				message: `OTP sent to ${contactType}`,
				data: {
					contactType,
					contactValue: contactValue.replace(/(.{3}).*(.{3})/, '$1***$2'), // Mask for security
				},
				statusCode: 200,
			};
		} catch (error) {
			return {
				success: false,
				message: `Failed to send OTP: ${error.message}`,
				data: null,
				statusCode: 500,
			};
		}
	}

	async loginWithUnifiedOtp(
		email?: string,
		phoneNumber?: string,
		code?: string,
		ipAddress?: string,
		userAgent?: string,
	) {
		const contactType = phoneNumber ? 'sms' : 'email';
		const contactValue = email || phoneNumber;

		if (!contactValue || !code) {
			return {
				success: false,
				message: 'Email/phone number and OTP code are required',
				data: null,
				statusCode: 400,
			};
		}

		// Verify OTP
		const otpResult = await this.otpService.verifyOtp({
			to: contactValue,
			channel: contactType,
			code,
		});
		console.log('Otpresult', otpResult);

		if (!otpResult.data) {
			console.error('OTP verification failed:', otpResult.message);
			return {
				success: false,
				message: otpResult.message,
				data: null,
				statusCode: otpResult.statusCode,
			};
		}

		// Find user by email or phone number
		let user: User | null = null;
		if (contactType === 'email') {
			user = await this.userService.findByEmail(contactValue);
		} else {
			user = await this.userService.findByPhoneNumber(contactValue);
		}

		if (!user) {
			return {
				success: false,
				message: 'User not found',
				data: null,
				statusCode: 404,
			};
		}

		// Create session
		const { session, token } = await this.sessionService.createSession(
			user,
			ipAddress,
			userAgent,
		);

		return {
			success: true,
			message: 'Login successful',
			data: {
				user: {
					id: user.id,
					name: user.name,
					email: user.email,
					phoneNumber: user.phoneNumber,
					role: user.role,
				},
				token,
				sessionId: session.id,
				expiresAt: session.expiresAt,
				contactType,
			},
			statusCode: 200,
		};
	}
}
