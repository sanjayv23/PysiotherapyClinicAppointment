import { Module } from '@nestjs/common';
import { PatientDetailsModule } from './patient-details/patient-details.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { pgConfig } from 'dbConfig';

import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { SeedModule } from './seed/seed.module';
import { OtpModule } from './otp/otp.module';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';

import { DoctorModule } from './doctor/doctor.module';
import { SlotModule } from './slot/slot.module';
import { SessionModule } from './session/session.module';

import { ThrottlerModule } from '@nestjs/throttler';
import { BillingModule } from './billing/billing.module';
import { NotificationController } from './notification/notification.controller';
import { NotificationModule } from './notification/notification.module';
import { AppController } from './app.controller';


@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		DatabaseModule,
		UserModule,
		SeedModule,
		OtpModule,
		AuthModule,
		EmailModule,

		DoctorModule,
		SlotModule,
		SessionModule,

		PatientDetailsModule,
		ThrottlerModule.forRoot([{
			ttl: 60,
			limit:1
		}]),
		BillingModule,
		NotificationModule

	],
	controllers: [NotificationController, AppController],
	providers: [],
})
export class AppModule {}
