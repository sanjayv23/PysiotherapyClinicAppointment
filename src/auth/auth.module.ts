import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { OtpModule } from 'src/otp/otp.module';
import { EmailModule } from 'src/email/email.module';
import { SmsModule } from 'src/sms/sms.module';
import { SessionModule } from 'src/session/session.module';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
	imports: [OtpModule, UserModule, EmailModule, SmsModule, SessionModule, NotificationModule],
	controllers: [AuthController],
	providers: [AuthService],
	exports: [AuthService],
})
export class AuthModule {}
