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
import { WhatsappModule } from './whatsapp/whatsapp.module';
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


@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		DatabaseModule,
		UserModule,
		SeedModule,
		OtpModule,
		AuthModule,
		EmailModule,
<<<<<<< HEAD
		SmsModule,
		DoctorModule,
		SlotModule,
		SessionModule,
		WhatsappModule,
		
=======

		DoctorModule,
		SlotModule,
		SessionModule,

		PatientDetailsModule,
		ThrottlerModule.forRoot([{
			ttl: 60,
			limit:1
		}]),
		BillingModule,
		NotificationModule,
		WhatsappModule

>>>>>>> 2833e9c6b027bb8f10a0e6bf630e8140ca768393
	],
	controllers: [NotificationController, AppController, WhatsappController],
	providers: [WhatsappService],
})
export class AppModule {}
