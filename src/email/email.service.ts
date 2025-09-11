import { OnModuleInit, Logger, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter, SentMessageInfo } from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
	private readonly logger = new Logger(EmailService.name);
	private transporter: Transporter<SentMessageInfo>;

	constructor(private readonly configService: ConfigService) {}

	async onModuleInit() {
		if (
			process.env.NODE_ENV !== 'production' &&
			!this.configService.get('EMAIL_HOST')
		) {
			const account = await nodemailer.createTestAccount();
			this.transporter = nodemailer.createTransport({
				host: 'smtp.ethereal.email',
				port: 587,
				secure: false,
				auth: { user: account.user, pass: account.pass },
			});
			this.logger.warn(`Using Ethereal SMTP. User: ${account.user}`);
			return;
		}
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
			});

		this.transporter = transporter;
	}

	async sendMail(params: { to: string; subject: string; text: string }) {
		const { to, subject, text } = params;
		const from = this.configService.getOrThrow<string>('EMAIL_FROM');

		const info = await this.transporter.sendMail({ from, to, subject, text });
		const previewUrl = nodemailer.getTestMessageUrl(info);
		if (previewUrl) {
			this.logger.log(`Preview URL: ${previewUrl}`);
		}
		this.logger.log(`Email sent to ${to} with subject ${subject}`);
	}
}
