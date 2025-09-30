// twilio.service.ts
import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';

@Injectable()
export class TwilioService {
  private client: Twilio;

  constructor() {
    this.client = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
}


  async sendNotification(to: string, message: string) {
    try {
      // Try WhatsApp first
      await this.client.messages.create({
         from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,// Twilio sandbox or purchased WA number
        to: `whatsapp:+91${to}`,
        body: message,
      });
      console.log('WhatsApp sent!');
    } catch (err) {
      console.warn('WhatsApp failed, sending SMS...', err.message);

      // Fallback: SMS
      await this.client.messages.create({
        from: process.env.TWILIO_PHONE_NUMBER,
        to,
        body: message,
      });
      console.log('SMS sent!');
    }
  }
}
