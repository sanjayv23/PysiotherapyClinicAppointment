import { Body, Controller, Post } from '@nestjs/common';
import  { TwilioService } from './twilio.service';

@Controller('notification')
export class NotificationController {
    constructor(private readonly twilioService: TwilioService){}
    @Post('sms')
    async sendSms(@Body() body: { phone_number: string; message: string }) {
    return await this.twilioService.sendNotification(body.phone_number, body.message);
  }
}
