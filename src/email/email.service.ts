import { OnModuleInit, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from 'src/logging/logger.service';
import { Resend } from 'resend';

@Injectable()
export class EmailService implements OnModuleInit {
	private resend: Resend;

	constructor(
		private readonly configService: ConfigService,
		private readonly loggerService: LoggerService,
	) {}

	onModuleInit() {
		this.loggerService.logCommunication('Email service initialization started');

		// Initialize Resend for production
		const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
		if (resendApiKey) {
			this.resend = new Resend(resendApiKey);
			this.loggerService.logCommunication('Resend service initialized', {
				category: 'communication',
				service: 'resend',
			});
		} else {
			this.loggerService.logCommunication(
				'Resend API key not found, will use SMTP fallback',
				{
					category: 'communication',
					service: 'resend',
				},
			);
		}

		// if (
		// 	process.env.NODE_ENV === 'development' &&
		// 	!this.configService.get('EMAIL_HOST')
		// ) {
		// 	try {
		// 		const account = await nodemailer.createTestAccount();
		// 		this.transporter = nodemailer.createTransport({
		// 			host: 'smtp.ethereal.email',
		// 			port: 587,
		// 			secure: false,
		// 			auth: { user: account.user, pass: account.pass },
		// 		});
		// 		this.loggerService.logCommunication(
		// 			'Ethereal SMTP configured for development',
		// 			{
		// 				smtpUser: account.user,
		// 				host: 'smtp.ethereal.email',
		// 				port: 587,
		// 			},
		// 		);
		// 		return;
		// 	} catch (error) {
		// 		this.loggerService.logError('Failed to create Ethereal test account', {
		// 			error: error.message,
		// 			stack: error.stack,
		// 		});
		// 		throw error;
		// 	}
		// }

		// try {
		// 	const host = this.configService.getOrThrow<string>('EMAIL_HOST');
		// 	const port = this.configService.getOrThrow<number>('EMAIL_PORT');
		// 	const user = this.configService.getOrThrow<string>('EMAIL_USER');
		// 	const pass = this.configService.getOrThrow<string>('EMAIL_PASS');

		// 	// Use alternative port for production (non-development) environments like Render
		// 	const isProduction = process.env.NODE_ENV !== 'development';
		// 	const actualPort =
		// 		isProduction && host === 'smtp.gmail.com' ? 2587 : port;

		// 	const transporter: Transporter<SentMessageInfo> =
		// 		nodemailer.createTransport({
		// 			host,
		// 			port: actualPort,
		// 			secure: actualPort === 465, // true for 465, false for other ports
		// 			auth: {
		// 				user,
		// 				pass,
		// 			},
		// 			requireTLS: true,
		// 			connectionTimeout: 60000, // Increased for production
		// 			greetingTimeout: 30000,
		// 			socketTimeout: 90000,
		// 			family: 4, // force IPv4 in Render, avoids IPv6 stalls
		// 			logger: isProduction, // Enable logging in production
		// 			debug: !isProduction, // Enable debug only in development
		// 		});

		// 	this.transporter = transporter;

		// 	this.loggerService.logCommunication('SMTP transporter configured', {
		// 		host,
		// 		port: actualPort,
		// 		originalPort: port,
		// 		user: user.replace(/(.{3}).*(.{3})@/, '$1***$2@'), // Mask email for security
		// 		secure: actualPort === 465,
		// 		isProduction,
		// 	});
		// } catch (error) {
		// 	this.loggerService.logError('Failed to configure SMTP transporter', {
		// 		error: error.message,
		// 		stack: error.stack,
		// 	});
		// 	throw error;
		// }
	}

	async sendMail(params: { to: string; subject: string; text: string }) {
		const isProduction = process.env.NODE_ENV !== 'development';

		// Try Resend first in production if available
		if (isProduction && this.resend) {
			try {
				return await this.sendViaResend(params);
			} catch (error) {
				this.loggerService.logError('Resend failed, falling back to SMTP', {
					error: error.message,
					category: 'communication',
				});
				// Continue to SMTP fallback
			}
		}

		// // Use SMTP as fallback or for development
		// return await this.sendViaSMTP(params);
	}

	private async sendViaResend(params: {
		to: string;
		subject: string;
		text: string;
	}) {
		const { to, subject, text } = params;
		const startTime = Date.now();

		this.loggerService.logCommunication('Resend email sending initiated', {
			to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
			subject,
			textLength: text.length,
			category: 'communication',
		});

		try {
			const from =
				this.configService.get<string>('EMAIL_FROM') || 'onboarding@resend.dev';

			const { data, error } = await this.resend.emails.send({
				from,
				to: [to],
				subject,
				text,
			});

			if (error) {
				throw new Error(`Resend API error: ${error.message}`);
			}

			const responseTime = Date.now() - startTime;

			this.loggerService.logCommunication(
				'Email sent successfully via Resend',
				{
					to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
					subject,
					messageId: data?.id,
					responseTime,
					category: 'communication',
				},
			);

			return {
				messageId: data?.id,
				accepted: [to],
				rejected: [],
			};
		} catch (error) {
			const responseTime = Date.now() - startTime;

			this.loggerService.logError('Resend email sending failed', {
				to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
				subject,
				error: error.message,
				responseTime,
				category: 'communication',
			});

			throw error;
		}
	}

	// private async sendViaSMTP(params: {
	// 	to: string;
	// 	subject: string;
	// 	text: string;
	// }) {
	// 	const { to, subject, text } = params;
	// 	const startTime = Date.now();

	// 	this.loggerService.logCommunication('SMTP email sending initiated', {
	// 		to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'), // Mask email for security
	// 		subject,
	// 		textLength: text.length,
	// 		category: 'communication',
	// 	});

	// 	try {
	// 		const from = this.configService.getOrThrow<string>('EMAIL_FROM');

	// 		const info = await this.transporter.sendMail({ from, to, subject, text });
	// 		const responseTime = Date.now() - startTime;

	// 		const previewUrl = nodemailer.getTestMessageUrl(info);
	// 		if (previewUrl) {
	// 			this.loggerService.logCommunication('Ethereal preview URL generated', {
	// 				previewUrl,
	// 				to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
	// 				category: 'communication',
	// 			});
	// 		}

	// 		this.loggerService.logCommunication('Email sent successfully', {
	// 			to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
	// 			subject,
	// 			messageId: info.messageId,
	// 			responseTime,
	// 			accepted: info.accepted?.length || 0,
	// 			rejected: info.rejected?.length || 0,
	// 			category: 'communication',
	// 		});

	// 		return info;
	// 	} catch (error) {
	// 		const responseTime = Date.now() - startTime;

	// 		this.loggerService.logError('Email sending failed', {
	// 			to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
	// 			subject,
	// 			error: error.message,
	// 			stack: error.stack,
	// 			responseTime,
	// 			category: 'communication',
	// 		});

	// 		throw error;
	// 	}
	// }
}
