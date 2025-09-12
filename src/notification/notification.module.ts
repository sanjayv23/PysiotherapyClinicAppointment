import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { TwilioService } from './twilio.service';
import { NotificationController } from './notification.controller';

@Module({
  controllers: [NotificationController],
  providers: [NotificationService, TwilioService],
  exports: [NotificationService,TwilioService], // 👈 export to use in other modules
})
export class NotificationModule {}
