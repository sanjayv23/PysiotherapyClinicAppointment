import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { OtpModule } from 'src/otp/otp.module';
import { EmailModule } from 'src/email/email.module';

import { JwtModule } from '@nestjs/jwt';

@Module({
	imports: [
		OtpModule,
		UserModule,
		EmailModule,
		JwtModule.register({
			secret: process.env.JWT_SECRET_KEY || 'mysecretkey',
			signOptions: { expiresIn: '1h' },
		}),
	],
	controllers: [AuthController],
	providers: [AuthService],
	exports: [AuthService],
})
export class AuthModule {}
