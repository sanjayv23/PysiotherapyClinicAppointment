import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Otp } from './entities/otp.entity';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
	imports: [TypeOrmModule.forFeature([Otp]), NotificationModule],
	providers: [OtpService],
	exports: [OtpService],
})
export class OtpModule {}
