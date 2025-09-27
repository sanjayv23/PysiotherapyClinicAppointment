import { OnModuleInit, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter, SentMessageInfo } from 'nodemailer';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class EmailService implements OnModuleInit {
	private transporter: Transporter<SentMessageInfo>;

	constructor(
		private readonly configService: ConfigService,
		private readonly loggerService: LoggerService,
	) {}

	async onModuleInit() {
		this.loggerService.logCommunication('Email service initialization started');

		if (
			process.env.NODE_ENV === 'devleopment' &&
			!this.configService.get('EMAIL_HOST')
		) {
			try {
				const account = await nodemailer.createTestAccount();
				this.transporter = nodemailer.createTransport({
					host: 'smtp.ethereal.email',
					port: 587,
					secure: false,
					auth: { user: account.user, pass: account.pass },
				});
				this.loggerService.logCommunication(
					'Ethereal SMTP configured for development',
					{
						smtpUser: account.user,
						host: 'smtp.ethereal.email',
						port: 587,
					},
				);
				return;
			} catch (error) {
				this.loggerService.logError('Failed to create Ethereal test account', {
					error: error.message,
					stack: error.stack,
				});
				throw error;
			}
		}

		try {
			const host = this.configService.getOrThrow<string>('EMAIL_HOST');
			const port = this.configService.getOrThrow<number>('EMAIL_PORT');
			const user = this.configService.getOrThrow<string>('EMAIL_USER');
			const pass = this.configService.getOrThrow<string>('EMAIL_PASS');

			const transporter: Transporter<SentMessageInfo> =
				nodemailer.createTransport({
					host,
					port,
					secure: port === 465, // true for 465, false for other ports
					auth: {
						user,
						pass,
					},
					requireTLS: true,
					connectionTimeout: 30000,
					greetingTimeout: 15000,
					socketTimeout: 60000,
					family: 4, // force IPv4 in Render, avoids IPv6 stalls
					logger: true, // optional: log SMTP conversation
					debug: true,
				});

			this.transporter = transporter;

			this.loggerService.logCommunication('SMTP transporter configured', {
				host,
				port,
				user: user.replace(/(.{3}).*(.{3})@/, '$1***$2@'), // Mask email for security
				secure: port === 465,
			});
		} catch (error) {
			this.loggerService.logError('Failed to configure SMTP transporter', {
				error: error.message,
				stack: error.stack,
			});
			throw error;
		}
	}

	async sendMail(params: { to: string; subject: string; text: string }) {
		const { to, subject, text } = params;
		const startTime = Date.now();

		this.loggerService.logCommunication('Email sending initiated', {
			to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'), // Mask email for security
			subject,
			textLength: text.length,
		});

		try {
			const from = this.configService.getOrThrow<string>('EMAIL_FROM');

			const info = await this.transporter.sendMail({ from, to, subject, text });
			const responseTime = Date.now() - startTime;

			const previewUrl = nodemailer.getTestMessageUrl(info);
			if (previewUrl) {
				this.loggerService.logCommunication('Ethereal preview URL generated', {
					previewUrl,
					to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
				});
			}

			this.loggerService.logCommunication('Email sent successfully', {
				to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
				subject,
				messageId: info.messageId,
				responseTime,
				accepted: info.accepted?.length || 0,
				rejected: info.rejected?.length || 0,
			});

			return info;
		} catch (error) {
			const responseTime = Date.now() - startTime;

			this.loggerService.logError('Email sending failed', {
				to: to.replace(/(.{3}).*(.{3})@/, '$1***$2@'),
				subject,
				error: error.message,
				stack: error.stack,
				responseTime,
			});

			throw error;
		}
	}
}
