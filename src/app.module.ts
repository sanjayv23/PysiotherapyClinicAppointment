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
import { WhatsappModule } from './whatsapp/whatsapp.module';
// import { SmsService } from './sms/sms.service';
// import { UserService } from './user/user.service';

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
		WhatsappModule,
		
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
