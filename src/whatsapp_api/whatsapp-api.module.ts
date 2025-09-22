import { Module } from '@nestjs/common';
import { WhatsappApiController } from './whatsapp-api.controller';
import { SlotModule } from '../slot/slot.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from '../user/user.module';

@Module({
  imports: [SlotModule, ConfigModule, UserModule],
  controllers: [WhatsappApiController],
  
})
export class WhatsappApiModule {}
