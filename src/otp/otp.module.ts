import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Otp } from './entities/otp.entity';
import { SmsModule } from 'src/sms/sms.module';

@Module({
	imports: [TypeOrmModule.forFeature([Otp]), SmsModule],
	providers: [OtpService],
	exports: [OtpService],
})
export class OtpModule {}
