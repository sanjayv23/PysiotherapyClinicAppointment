import { Module } from '@nestjs/common';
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

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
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
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
