// src/whatsapp/whatsapp.module.ts
import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { UserModule } from '../user/user.module'; // Import UserModule
import { SmsModule } from '../sms/sms.module'; // Import SmsModule
import { PatientDetailsModule } from '../patient-details/patient-details.module'; // Import PatientDetailsModule
import { SlotModule } from '../slot/slot.module';
@Module({
  imports: [UserModule, SmsModule, PatientDetailsModule, SlotModule], // Add modules
  controllers: [WhatsappController],
  providers: [],
})
export class WhatsappModule {}
