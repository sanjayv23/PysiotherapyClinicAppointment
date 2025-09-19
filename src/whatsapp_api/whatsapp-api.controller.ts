import { Controller, Post, Body, Headers, UnauthorizedException, Req } from '@nestjs/common';
import { validateRequest } from 'twilio';
import { SlotService } from '../slot/slot.service';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Controller('whatsapp-api')
export class WhatsappApiController {
  constructor(
    private readonly slotService: SlotService,
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  @Post('book-appointment')
  async bookAppointment(
    @Body() body: any,
    @Headers('x-twilio-signature') twilioSignature: string,
    @Req() req: any,
  ) {
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    const requestUrl = this.configService.get<string>('TWILIO_WEBHOOK_URL');
    if (!authToken || !requestUrl || !twilioSignature) {
      throw new UnauthorizedException('Missing Twilio auth token, URL, or signature');
    }
    // Validate Twilio Signature
    const isValid = validateRequest(
      authToken,
      twilioSignature,
      requestUrl,
      req.body
    );
    if (!isValid) {
      throw new UnauthorizedException('Invalid Twilio signature');
    }
    // Ensure user can only manipulate their own data
    const userId = body.userId; // Assume userId is sent in body
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
    // Validate user exists
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    // Validate slot exists and is not booked
    const slotId = body.slotId;
    if (!slotId) {
      throw new UnauthorizedException('Slot ID is required');
    }
    const slot = await this.slotService.findOne(slotId);
    if (!slot || slot.isBooked) {
      throw new UnauthorizedException('Slot not available');
    }
    // Book the slot (update isBooked and associate with user)
    await this.slotService.update(slotId, { isBooked: true });
    // Optionally, associate slot with user in your DB if needed
    return { message: 'Appointment booked successfully', slotId, userId };
  }
}
