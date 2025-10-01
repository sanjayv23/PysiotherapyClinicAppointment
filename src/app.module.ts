import { Module } from '@nestjs/common';
import { PatientDetailsModule } from './patient-details/patient-details.module';

import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { SeedModule } from './seed/seed.module';
import { OtpModule } from './otp/otp.module';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';

import { SmsModule } from './sms/sms.module';


import { DoctorModule } from './doctor/doctor.module';
import { SlotModule } from './slot/slot.module';
import { SessionModule } from './session/session.module';


// import { SmsService } from './sms/sms.service';
// import { UserService } from './user/user.service';

import { ThrottlerModule } from '@nestjs/throttler';
import { BillingModule } from './billing/billing.module';
import { NotificationController } from './notification/notification.controller';
import { NotificationModule } from './notification/notification.module';
import { AppController } from './app.controller';
import { WhatsappController } from './whatsapp/whatsapp.controller';
import { WhatsappService } from './whatsapp/whatsapp.service';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { LoggingModule } from './logging/logging.module';
import { TestimonialModule } from './testimonial/testimonial.module';
import { ReviewModule } from './review/review.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { ReminderModule } from './reminder/reminder.module';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		LoggingModule,
		DatabaseModule,
		UserModule,
		SeedModule,
		OtpModule,
		AuthModule,
		EmailModule,
		SmsModule,
		DoctorModule,
		SlotModule,
		SessionModule,
WhatsappModule,
		
PatientDetailsModule,
		AnnouncementModule,
		ReviewModule,
		TestimonialModule,
		ReminderModule,
		ThrottlerModule.forRoot([
			{
				ttl: 60,
				limit: 1,
			},
		]),
		BillingModule,
		NotificationModule,
		WhatsappModule,
	],
	controllers: [NotificationController, AppController],
	providers: [],
})
export class AppModule {}
