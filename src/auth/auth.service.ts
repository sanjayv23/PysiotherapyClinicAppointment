import { Injectable } from '@nestjs/common';

import { OtpService } from 'src/otp/otp.service';
import { UserService } from 'src/user/user.service';
import { Role } from 'src/user/enum/role.enum';
import { EmailService } from 'src/email/email.service';
import { SessionService } from 'src/session/session.service';
import { User } from 'src/user/entities/user.entity';
// import { SmsService } from 'src/sms/sms.service';

@Injectable()
export class AuthService {
	constructor(
		private readonly otpService: OtpService,
		private readonly userService: UserService,
		private readonly emailService: EmailService,

		private readonly sessionService: SessionService,
		// private readonly smsService: SmsService,
	) {}

	// Legacy OTP endpoints and legacy login flows are disabled.
	// Only unified endpoints are supported below.

	async logout(sessionId: string) {
		await this.sessionService.deactivateSession(sessionId);
		return {
			success: true,
			message: 'Logout successful',
			data: null,
			statusCode: 200,
		};
	}

	// Unified OTP Methods
	async requestUnifiedOtp(email?: string, phoneNumber?: string, isAdmin: boolean = false) {
		const contactType = email ? 'email' : 'sms';
		const contactValue = email || phoneNumber;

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
				// SMS handled by OTP service integration
			}

			console.log(`OTP Code for ${contactType}:`, code);

			return {
				success: true,
				message: `OTP sent to ${contactType}`,
				data: {
					contactType,
					contactValue: contactValue.replace(/(.{3}).*(.{3})/, '$1***$2'),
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

	async loginWithUnifiedOtp(email?: string, phoneNumber?: string, code?: string, ipAddress?: string, userAgent?: string) {
		const contactType = email ? 'email' : 'sms';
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

		// Mark user as OTP verified
		try {
			await this.userService.update(user.id, { isOtpVerified: true } as any);
		} catch {}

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
