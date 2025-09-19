import {
	Controller,
	Post,
	Body,
	Res,
	Headers,
	Req,
	UnauthorizedException,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { twiml, validateRequest } from 'twilio';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';
import { SmsService } from '../sms/sms.service';

@Controller('whatsapp')
export class WhatsappController {
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
        private readonly SmsService: SmsService,
	) {}

	@Post('/sms')
	async handleIncomingMessage(
		@Body() reqBody: any,
		@Res() res: Response,
		@Headers('x-twilio-signature') twilioSignature: string,
		@Req() req: Request,
	) {
		// 1. Load Auth Token and Webhook URL
		const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
		const requestUrl = this.configService.get<string>('TWILIO_WEBHOOK_URL');
		// Example: https://yourdomain.com/whatsapp/sms

		if (!authToken || !requestUrl || !twilioSignature) {
			throw new UnauthorizedException(
				'Missing Twilio auth token, URL, or signature',
			);
		}
		// 2. Validate Twilio Signature
		const isValid = validateRequest(
			authToken,
			twilioSignature,
			requestUrl,
			reqBody,
		);

		if (!isValid) {
			throw new UnauthorizedException('Invalid Twilio signature');
		}

		// 3. Build TwiML response
		const twimlResponse = new twiml.MessagingResponse();

		if (!reqBody.From) {
			console.error("Webhook request is missing 'From' property.");
			twimlResponse.message('An error occurred. Please try again.');
			res.type('text/xml').send(twimlResponse.toString());
			return;
		}

		const phoneNumber = reqBody.From.replace('whatsapp:+91', '');

		try {
			const user = await this.userService.findByPhoneNumber(phoneNumber);

			if (user) {
				const incomingMsg = reqBody.Body.toLowerCase();
				console.log('Incoming message:', incomingMsg);
				if (incomingMsg.includes('hi')) {
            	      await this.SmsService.welcometemplate(phoneNumber);
				} 
				else if (incomingMsg.includes('book appointment')) {
					console.log('Booking appointment for:', phoneNumber);
					await this.SmsService.bookappointmenttemplate(phoneNumber);
				}
				
                else {
					twimlResponse.message(
						"I didn’t understand. Reply 'Hi' to see options.",
					);
				}
			} else {
				twimlResponse.message(
					"Looks like you're not registered yet. Please sign up here: https://your-website.com/register",
				);
			}
		} catch (err) {
			console.error('DB Error:', err);
			twimlResponse.message('Something went wrong. Please try again later.');
		}

		res.type('text/xml').send(twimlResponse.toString());
	}
}
