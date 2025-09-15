// whatsapp.controller.ts
import { Controller, Post, Body, Res } from '@nestjs/common';
import type { Response } from 'express';
import * as twilio from 'twilio';

@Controller('webhook')
export class WhatsappController {
  @Post('whatsapp')
  async handleIncoming(@Body() body: any, @Res() res: Response) {
    const MessagingResponse = twilio.twiml.MessagingResponse;
    const twiml = new MessagingResponse();

    const incomingMessage = body.Body?.toLowerCase();

    if (incomingMessage.includes('book')) {
      twiml.message(
        'Thanks for choosing our clinic 🏥.\nPlease provide:\n1. Name\n2. Preferred Date & Time\n3. Contact Number'
      );
    } else if (incomingMessage.includes('hello')) {
      twiml.message('👋 Hello! Welcome to our Clinic. Reply with "book slot" to book an appointment.');
    } else {
      twiml.message('I didn’t understand that. Type "book slot" to book an appointment.');
    }

    res.type('text/xml').send(twiml.toString());
  }
}
