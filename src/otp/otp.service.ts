import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { Otp } from './entities/otp.entity';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcryptjs';
import { APIResponse } from 'src/common/DataIntrfaces';
import { TwilioService } from 'src/notification/twilio.service';

type Channel = 'email' | 'sms';

interface GenerateOtpArgs {
	to: string;
	channel: Channel;
	length?: number; // Default to 6
	ttlSec?: number; // Default to 5 minutes
	resendCooldownSec?: number; // Default to 1 minute
}

interface VerifyOtpArgs {
	to: string;
	code: string;
	channel: Channel;
}

@Injectable()
export class OtpService {
	private readonly logger = new Logger(OtpService.name);

	constructor(
		@InjectRepository(Otp)
		private readonly otpRepository: Repository<Otp>,
		private readonly configService: ConfigService,
		private readonly twilioService: TwilioService,
	) {}

	async generateOtp(args: GenerateOtpArgs): Promise<string> {
		
		const {
			to,
			channel,
			length = this.configService.getOrThrow('OTP_LENGTH'),
			ttlSec = this.configService.getOrThrow('OTP_TTL_SEC'),
			resendCooldownSec = this.configService.getOrThrow(
				'OTP_RESEND_COOLDOWN_SEC',
			),
		} = args;
		
		const now = new Date();
		const coolDownSince = new Date(now.getTime() - resendCooldownSec * 1000);

		const where =
			channel === 'email'
				? { email: to, isUsed: false, createdAt: MoreThan(coolDownSince) }
				: {
						phoneNumber: to,
						isUsed: false,
						createdAt: MoreThan(coolDownSince),
					};

		const recent = await this.otpRepository.findOne({
			where,
			order: { createdAt: 'DESC' },
		});
		if (recent && recent.expiresAt > now) {
			this.logger.error('OtP recently issued. Try again later.');
			throw new Error(
				`OTP recently issued. Try again in ${Math.max(1, Math.ceil((recent.createdAt.getTime() + resendCooldownSec * 1000 - now.getTime()) / 1000))}s`,
			);
		}
		const saltRounds = this.configService.getOrThrow('OTP_BCRYPT_SALT');
		const code = this.generateNumericCode(length);
		const codeHash = await bcrypt.hash(code, saltRounds);

		const expiresAt = new Date(now.getTime() + ttlSec * 1000);

		const entity = this.otpRepository.create({
			email: channel === 'email' ? to : null,
			phoneNumber: channel === 'sms' ? to : null,
			codeHash,
			channel,
			expiresAt,
			isUsed: false,
		});

		await this.otpRepository.save(entity);
		this.logger.log(
			`Generated OTP for ${to} via ${channel}: ${code} (expires at ${expiresAt.toISOString()})`,
		);

		// Send OTP via appropriate channel
		if (channel === 'sms') {
			try {
				console.log("to: ",to);
				await this.twilioService.sendNotification(to, `Your OTP code is ${code}`);
			} catch (error) {
				this.logger.error(`Failed to send SMS OTP to ${to}`);
				throw new Error(`Failed to send SMS OTP: ${error.message}`);
			}	
		}

		return code;
	}

	async verifyOtp(args: VerifyOtpArgs): Promise<APIResponse<boolean>> {
		console.log(args)
		const { to, code, channel } = args;
		const now = new Date();

		const where =
			channel === 'email'
				? { email: to, isUsed: false }
				: { phoneNumber: to, isUsed: false };

		const otp = await this.otpRepository.findOne({
			where,
			order: { createdAt: 'DESC' },
		});
		if (!otp) {
			const message = `No OTP found for ${to} via ${channel}`;
			this.logger.warn(message);
			return { success: false, message, data: false, statusCode: 404 };
		}
		if (otp.attempts >= this.configService.getOrThrow('OTP_MAX_ATTEMPTS')) {
			const message = `OTP locked due to too many failed attempts for ${to} via ${channel}`;
			this.logger.warn(message);
			return { success: false, message, data: false, statusCode: 403 };
		}
		if (otp.expiresAt < now) {
			const message = `OTP expired for ${to} via ${channel}`;
			this.logger.warn(message);
			return { success: false, message, data: false, statusCode: 410 };
		}
		const match = await bcrypt.compare(code, otp.codeHash);
		if (!match) {
			otp.attempts += 1;
			await this.otpRepository.save(otp);
			const message = `Invalid OTP code for ${to} via ${channel}`;
			this.logger.warn(message);
			return { success: false, message, data: false, statusCode: 401 };
		}
		otp.isUsed = true;
		await this.otpRepository.save(otp);
		this.logger.log(`OTP verified for ${to} via ${channel}`);
		return {
			success: true,
			message: 'OTP verified',
			data: true,
			statusCode: 200,
		};
	}

	private generateNumericCode(length: number): string {
		// Cryptographically strong-ish numeric generator
		// For simplicity, use Math.random here; swap to crypto.randomInt for Node 16+
		// But Node 18 has crypto.randomInt:
		const digits: number[] = [];
		for (let i = 0; i < length; i++) {
			const n =
				typeof crypto?.randomInt === 'function'
					? crypto.randomInt(0, 10)
					: Math.floor(Math.random() * 10);
			digits.push(n);
		}
		// Avoid leading zero edge case if you dislike "000123"
		if (digits[0] === 0) digits[0] = 1 + ((digits[1] ?? 0) % 9);
		return digits.join('');
	}
}
