import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Twilio } from 'twilio';

@Injectable()
export class SmsService implements OnModuleInit {
	private readonly logger = new Logger(SmsService.name);
	private twilioClient: Twilio;

	constructor(private readonly configService: ConfigService) {}

	async onModuleInit() {
		const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
		const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');

		if (!accountSid || !authToken) {
			this.logger.warn('Twilio credentials not configured. SMS functionality will be disabled.');
			return;
		}

		this.twilioClient = new Twilio(accountSid, authToken);
		this.logger.log('Twilio SMS service initialized');
	}

	async sendSms(to: string, message: string): Promise<boolean> {
		try {
			if (!this.twilioClient) {
				this.logger.error('Twilio client not initialized. Check your credentials.');
				return false;
			}

			const fromNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');
			if (!fromNumber) {
				this.logger.error('Twilio phone number not configured');
				return false;
			}

			// Format and validate phone number
			const formattedTo = this.formatPhoneNumber(to);
			if (!formattedTo) {
				this.logger.error(`Invalid phone number format: ${to}`);
				return false;
			}

			this.logger.log(`Sending SMS to ${formattedTo} from ${fromNumber}`);
			console.log("formattedTo",formattedTo)
			console.log("fromNumber",fromNumber)
			console.log("message",message)
			const result = await this.twilioClient.messages.create({
				body: message,
				from:  process.env.TWILIO_PHONE_NUMBER,
				to: formattedTo,
			});

			this.logger.log(`SMS sent successfully to ${formattedTo}. SID: ${result.sid}`);
			return true;
		} catch (error) {
			this.logger.error(`Failed to send SMS to ${to}:`, error.message);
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
			const withCountryCode = '+91' + cleaned;
			if (this.isValidPhoneNumber(withCountryCode)) {
				return withCountryCode;
			}
		}
		
		// If it's 11 digits starting with 1, add + prefix
		if (cleaned.length === 12 && cleaned.startsWith('91')) {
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
<<<<<<< Updated upstream
		return this.sendSms(phoneNumber, message);
	}

	async welcometemplate(to: string) {
		if (!this.twilioClient) {
			this.logger.error('Twilio client not initialized. Check your credentials.');
			return;
		}
		
		// Use your environment variable for the Twilio number to avoid hardcoding
		const fromNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');

		return await this.twilioClient.messages.create({
			contentSid: 'HX021af74b4f2fa6b6bbebf8bae413f86b', // your approved template SID
			
			from: `whatsapp:${fromNumber}`,
			to: `whatsapp:+91${to}`,
		});
	}

	async bookappointmenttemplate(to: string) {
		if (!this.twilioClient) {
			this.logger.error('Twilio client not initialized. Check your credentials.');
			return;
		}
		
		// Use your environment variable for the Twilio number to avoid hardcoding
		const fromNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');

		return await this.twilioClient.messages.create({
			contentSid: 'HX1684f51bd2dd5a4a151364130642165a', // your approved template SID
			contentVariables: JSON.stringify({
				1: 'Today ',
				2: '10:00 AM, 25th Dec 2023',
				3: 'Tomorrow ',
				4: '10:00 AM, 26th Dec 2023',
			}),
			from: `whatsapp:${fromNumber}`,
			to: `whatsapp:+91${to}`,
		});
	}
}
