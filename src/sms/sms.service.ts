import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class SmsService implements OnModuleInit {
	private twilioClient: Twilio;

	constructor(
		private readonly configService: ConfigService,
		private readonly loggerService: LoggerService,
	) {}

	async onModuleInit() {
		this.loggerService.logCommunication('SMS service initialization started');
		
		const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
		const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
		const phoneNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');

		if (!accountSid || !authToken) {
			this.loggerService.warning('Twilio credentials not configured. SMS functionality will be disabled.', {
				accountSidPresent: !!accountSid,
				authTokenPresent: !!authToken,
				phoneNumberPresent: !!phoneNumber,
			});
			return;
		}

		try {
			this.twilioClient = new Twilio(accountSid, authToken);
			
			this.loggerService.logCommunication('Twilio SMS service initialized successfully', {
				accountSid: accountSid.substring(0, 8) + '***', // Mask for security
				phoneNumber: phoneNumber ? phoneNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3') : 'Not configured',
			});
		} catch (error) {
			this.loggerService.logError('Failed to initialize Twilio SMS service', {
				error: error.message,
				stack: error.stack,
			});
			throw error;
		}
	}

	async sendSms(to: string, message: string): Promise<boolean> {
		const startTime = Date.now();
		const maskedTo = to.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3');
		
		this.loggerService.logCommunication('SMS sending initiated', {
			to: maskedTo,
			messageLength: message.length,
		});
		
		try {
			if (!this.twilioClient) {
				this.loggerService.logError('Twilio client not initialized. Check your credentials.', {
					to: maskedTo,
				});
				return false;
			}

			const fromNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');
			if (!fromNumber) {
				this.loggerService.logError('Twilio phone number not configured', {
					to: maskedTo,
				});
				return false;
			}

			// Format and validate phone number
			const formattedTo = this.formatPhoneNumber(to);
			if (!formattedTo) {
				this.loggerService.logError('Invalid phone number format', {
					originalNumber: maskedTo,
					reason: 'Failed phone number validation',
				});
				return false;
			}

			this.loggerService.logCommunication('Sending SMS via Twilio', {
				to: formattedTo.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
				from: fromNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
				messageLength: message.length,
			});
			
			console.log("formattedTo",formattedTo); // Keep for development
			console.log("fromNumber",fromNumber);
			console.log("message",message);
			
			const result = await this.twilioClient.messages.create({
				body: message,
				from: process.env.TWILIO_PHONE_NUMBER,
				to: formattedTo,
			});
			
			const responseTime = Date.now() - startTime;

			this.loggerService.logCommunication('SMS sent successfully', {
				to: formattedTo.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
				messageSid: result.sid,
				status: result.status,
				responseTime,
				price: result.price,
				priceUnit: result.priceUnit,
			});
			
			return true;
		} catch (error) {
			const responseTime = Date.now() - startTime;
			
			this.loggerService.logError('SMS sending failed', {
				to: maskedTo,
				error: error.message,
				stack: error.stack,
				errorCode: error.code,
				errorStatus: error.status,
				responseTime,
			});
			
			return false;
		}
	}

	private formatPhoneNumber(phoneNumber: string): string | null {
		// Remove all non-digit characters
		const cleaned = phoneNumber.replace(/\D/g, '');
		
		// If already has country code (starts with +), just clean it
		if (phoneNumber.startsWith('+')) {
			const cleanedWithPlus = '+' + cleaned;
			if (this.isValidPhoneNumber(cleanedWithPlus)) {
				return cleanedWithPlus;
			}
		}
		
		// If it's a 10-digit number, assume it's US/Canada and add +1
		if (cleaned.length === 10) {

			const withCountryCode = '+1' + cleaned;

			if (this.isValidPhoneNumber(withCountryCode)) {
				return withCountryCode;
			}
		}
		
		// If it's 11 digits starting with 1, add + prefix

		if (cleaned.length === 11 && cleaned.startsWith('1')) {

			const withPlus = '+' + cleaned;
			if (this.isValidPhoneNumber(withPlus)) {
				return withPlus;
			}
		}
		
		// For international numbers (7-15 digits), add + prefix
		if (cleaned.length >= 7 && cleaned.length <= 15) {
			const withPlus = '+' + cleaned;
			if (this.isValidPhoneNumber(withPlus)) {
				return withPlus;
			}
		}
		
		return null;
	}

	private isValidPhoneNumber(phoneNumber: string): boolean {
		// Basic validation: starts with +, followed by 7-15 digits
		const phoneRegex = /^\+[1-9]\d{6,14}$/;
		return phoneRegex.test(phoneNumber);
	}

	async sendOtpSms(phoneNumber: string, otpCode: string): Promise<boolean> {
		const message = `Your OTP code is: ${otpCode}. This code will expire in 5 minutes. Do not share this code with anyone.`;
		
		this.loggerService.logCommunication('OTP SMS request initiated', {
			phoneNumber: phoneNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
			otpLength: otpCode.length,
		});

		const result = await this.sendSms(phoneNumber, message);
		
		if (result) {
			this.loggerService.logCommunication('OTP SMS sent successfully', {
				phoneNumber: phoneNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
			});
		} else {
			this.loggerService.logError('OTP SMS sending failed', {
				phoneNumber: phoneNumber.replace(/(\+\d{1,3})(\d+)(\d{4})/, '$1***$3'),
			});
		}
		
		return result;
	}
}
