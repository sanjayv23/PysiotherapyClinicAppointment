// src/whatsapp/whatsapp.module.ts
import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { UserModule } from '../user/user.module'; // Import UserModule
import { SmsModule } from '../sms/sms.module'; // Import SmsModule
import { PatientDetailsModule } from '../patient-details/patient-details.module'; // Import PatientDetailsModule
import { SlotModule } from '../slot/slot.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnhandledWhatsappMessage } from './entities/unhandled-message.entity';
import { WhatsappService } from './whatsapp.service';
import { SessionModule } from 'src/session/session.module';
@Module({
  imports: [UserModule, SmsModule, PatientDetailsModule, SlotModule, SessionModule, TypeOrmModule.forFeature([UnhandledWhatsappMessage])], // Add modules
  controllers: [WhatsappController],
  providers: [WhatsappService],
})
export class WhatsappModule {}
