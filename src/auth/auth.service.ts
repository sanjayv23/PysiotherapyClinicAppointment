import { Injectable } from '@nestjs/common';

import { OtpService } from 'src/otp/otp.service';
import { UserService } from 'src/user/user.service';
import { Role } from 'src/user/enum/role.enum';
import { EmailService } from 'src/email/email.service';
import { SessionService } from 'src/session/session.service';
import { User } from 'src/user/entities/user.entity';
import { SmsService } from 'src/sms/sms.service';
import { LoggerService } from 'src/logging/logger.service';
import { NotificationService } from 'src/notification/notification.service';	
import  { TwilioService } from 'src/notification/twilio.service';
@Injectable()
export class AuthService {
	constructor(
		private readonly otpService: OtpService,
		private readonly userService: UserService,
		private readonly emailService: EmailService,
		private readonly sessionService: SessionService,
		private readonly smsService: SmsService,
		private readonly loggerService: LoggerService,
		private readonly NotificationService: NotificationService,
		private readonly twilioService: TwilioService
	) {}

	// async requestEmailOtp(email: string) {
	// 	this.loggerService.logAuth('Email OTP request initiated', { email, type: 'admin' });
		
	// 	const user = await this.userService.findByEmail(email);
	// 	if (!user || ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
	// 		this.loggerService.logSecurityEvent('Unauthorized email OTP request', 'medium', {
	// 			email,
	// 			reason: !user ? 'User not found' : 'Insufficient privileges',
	// 			userRole: user?.role,
	// 		});
	// 		return false;
	// 	}
		
	// 	const code = await this.otpService.generateOtp({
	// 		to: email,
	// 		channel: 'email',
	// 	});
		
	// 	await this.emailService.sendMail({
	// 		to: email,
	// 		subject: 'Your OTP Code',
	// 		text: `Your OTP code is ${code}`,
	// 	});

	// 	this.loggerService.logAuth('Email OTP sent successfully', {
	// 		email,
	// 		userId: user.id,
	// 		userRole: user.role,
	// 		otpLength: code.length,
	// 	});
		
	// 	console.log('OTP Code:', code); // Keep for development
	// 	return true;
	// }

	// async requestUserEmailOtp(email: string) {
	// 	console.log('email', email);
	// 	const user = await this.userService.findByEmail(email);
	// 	console.log('useris', user);
	// 	if (!user) {
	// 		return false;
	// 	}
	// 	const code = await this.otpService.generateOtp({
	// 		to: email,
	// 		channel: 'email',
	// 	});
	// 	this.emailService.sendMail({
	// 		to: email,
	// 		subject: 'Your OTP Code',
	// 		text: `Your OTP code is ${code}`,
	// 	});

	// 	console.log('OTP Code:', code);
	// 	return true;
	// }

	// async verifyEmailOtp(email: string, code: string) {
	// 	return this.otpService.verifyOtp({ to: email, channel: 'email', code });
	// }


	// async requestMobileOtp(phoneNumber: string) {
	// 	this.loggerService.logAuth('Mobile OTP request initiated', { phoneNumber, type: 'user'  });
		
	// 	const user = await this.userService.findByPhoneNumber(phoneNumber);
	// 	if (!user) {
	// 		this.loggerService.logSecurityEvent('Mobile OTP request for non-existent user', 'medium', {
	// 			phoneNumber,
	// 			reason: 'User not found',
	// 		});
	// 		return false;
	// 	}
		
	// 	const code = await this.otpService.generateOtp({
	// 		to: phoneNumber,
	// 		channel: 'sms',
	// 	});

	// 	this.loggerService.logAuth('Mobile OTP sent successfully', {
	// 		phoneNumber,
	// 		userId: user.id,
	// 		userRole: user.role,
	// 		otpLength: code.length,
	// 	});

	// 	console.log('Mobile OTP Code:', code); // Keep for development
	// 	return true;
	// }

	// async requestAdminMobileOtp(phoneNumber: string) {
	// 	this.loggerService.logAuth('Admin mobile OTP request initiated', { phoneNumber, type: 'admin' });
		
	// 	const user = await this.userService.findByPhoneNumber(phoneNumber);
	// 	if (!user || ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
	// 		this.loggerService.logSecurityEvent('Unauthorized admin mobile OTP request', 'high', {
	// 			phoneNumber,
	// 			reason: !user ? 'User not found' : 'Insufficient privileges',
	// 			userRole: user?.role,
	// 		});
	// 		return false;
	// 	}
		
	// 	const code = await this.otpService.generateOtp({
	// 		to: phoneNumber,
	// 		channel: 'sms',
	// 	});

	// 	this.loggerService.logAuth('Admin mobile OTP sent successfully', {
	// 		phoneNumber,
	// 		userId: user.id,
	// 		userRole: user.role,
	// 		otpLength: code.length,
	// 	});

	// 	console.log('Admin Mobile OTP Code:', code); // Keep for development
	// 	return true;
	// }

	// async verifyMobileOtp(phoneNumber: string, code: string) {
	// 	return this.otpService.verifyOtp({ to: phoneNumber, channel: 'sms', code });
	// }

	// async loginWithOtp(email: string, code: string, ipAddress?: string, userAgent?: string) {
	// 	this.loggerService.logAuth('Email OTP login attempt', { email, ip: ipAddress });

	// 	const otpResult = await this.verifyEmailOtp(email, code);

	// 	if (!otpResult.data) {
	// 		this.loggerService.logSecurityEvent('Failed email OTP login attempt', 'medium', {
	// 			email,
	// 			ip: ipAddress,
	// 			userAgent,
	// 			reason: otpResult.message,
	// 			statusCode: otpResult.statusCode,
	// 		});
	// 		return {
	// 			success: false,
	// 			message: otpResult.message,
	// 			data: null,
	// 			statusCode: otpResult.statusCode,
	// 		};
	// 	}

	// 	// Get user details
	// 	const user = await this.userService.findByEmail(email);
	// 	if (!user) {
	// 		this.loggerService.logError('User not found during login', {
	// 			email,
	// 			ip: ipAddress,
	// 			userAgent,
	// 		});
	// 		return {
	// 			success: false,
	// 			message: 'User not found',
	// 			data: null,
	// 			statusCode: 404,
	// 		};
	// 	}

	// 	// Create session
	// 	const { session, token } = await this.sessionService.createSession(
	// 		user,
	// 		ipAddress,
	// 		userAgent,
	// 	);
		
	// 	this.loggerService.logAuth('Email OTP login successful', {
	// 		email,
	// 		userId: user.id,
	// 		userRole: user.role,
	// 		sessionId: session.id,
	// 		ip: ipAddress,
	// 		userAgent,
	// 	});

	// 	return {
	// 		success: true,
	// 		message: 'Login successful',
	// 		data: {
	// 			user: {
	// 				id: user.id,
	// 				name: user.name,
	// 				email: user.email,
	// 				role: user.role,
	// 			},
	// 			token,
	// 			sessionId: session.id,
	// 			expiresAt: session.expiresAt,
	// 		},
	// 		statusCode: 200,
	// 	};
	// }

	// async loginWithMobileOtp(phoneNumber: string, code: string, ipAddress?: string, userAgent?: string) {
	// 	this.loggerService.logAuth('Mobile OTP login attempt', { phoneNumber, ip: ipAddress });
		
	// 	const otpResult = await this.verifyMobileOtp(phoneNumber, code);
		
	// 	if (!otpResult.data) {
	// 		this.loggerService.logSecurityEvent('Failed mobile OTP login attempt', 'medium', {
	// 			phoneNumber,
	// 			ip: ipAddress,
	// 			userAgent,
	// 			reason: otpResult.message,
	// 			statusCode: otpResult.statusCode,
	// 		});
	// 		return {
	// 			success: false,
	// 			message: otpResult.message,
	// 			data: null,
	// 			statusCode: otpResult.statusCode,
	// 		};
	// 	}

	// 	// Get user details
	// 	const user = await this.userService.findByPhoneNumber(phoneNumber);
	// 	if (!user) {
	// 		this.loggerService.logError('User not found during mobile login', {
	// 			phoneNumber,
	// 			ip: ipAddress,
	// 			userAgent,
	// 		});
	// 		return {
	// 			success: false,
	// 			message: 'User not found',
	// 			data: null,
	// 			statusCode: 404,
	// 		};
	// 	}

	// 	// Create session
	// 	const { session, token } = await this.sessionService.createSession(
	// 		user,
	// 		ipAddress,
	// 		userAgent,
	// 	);

	// 	this.loggerService.logAuth('Mobile OTP login successful', {
	// 		phoneNumber,
	// 		userId: user.id,
	// 		userRole: user.role,
	// 		sessionId: session.id,
	// 		ip: ipAddress,
	// 		userAgent,
	// 	});

	// 	return {
	// 		success: true,
	// 		message: 'Login successful',
	// 		data: {
	// 			user: {
	// 				id: user.id,
	// 				name: user.name,
	// 				email: user.email,
	// 				phoneNumber: user.phoneNumber,
	// 				role: user.role,
	// 			},
	// 			token,
	// 			sessionId: session.id,
	// 			expiresAt: session.expiresAt,
	// 		},
	// 		statusCode: 200,
	// 	};
	// }

	async logout(sessionId: string, userId?: string) {
		this.loggerService.logAuth('Logout initiated', { sessionId, userId });
		
		await this.sessionService.deactivateSession(sessionId);
		
		this.loggerService.logAuth('Logout successful', { sessionId, userId });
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
		console.log("contactValue", contactValue)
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
		//console.log("usersssuser", user)

		if (!user) {
			return {
				success: false,
				message: 'User not found',
				data: null,
				statusCode: 404,
			};
			// Implicitly create a new user if they don't exist
			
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
			console.log("contactValue phone", contactValue);
			if (contactType === 'email') {
				await this.emailService.sendMail({
					to: contactValue,
					subject: 'Your OTP Code',
					text: `Your OTP code is ${code}`,
				});

			} else {
				// SMS is now handled internally by OtpService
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
