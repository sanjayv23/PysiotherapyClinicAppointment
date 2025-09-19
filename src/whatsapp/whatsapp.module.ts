// src/whatsapp/whatsapp.module.ts
import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { UserModule } from '../user/user.module'; // Import UserModule
import { SmsModule } from '../sms/sms.module'; // Import SmsModule
@Module({
  imports: [UserModule, SmsModule], // Add UserModule and SmsModule to the imports array
  controllers: [WhatsappController],
  providers: [],
})
export class WhatsappModule {}
