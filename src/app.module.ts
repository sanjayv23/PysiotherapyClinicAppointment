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

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		DatabaseModule,
		UserModule,
		SeedModule,
		OtpModule,
		AuthModule,
		EmailModule,
		PatientDetailsModule,
		
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
