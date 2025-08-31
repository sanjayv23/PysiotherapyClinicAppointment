import { Module } from '@nestjs/common';
<<<<<<< HEAD
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PatientDetailsController } from './patient-details/patient-details.controller';
import { PatientDetailsService } from './patient-details/patient-details.service';
import { PatientDetailsModule } from './patient-details/patient-details.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { pgConfig } from 'dbConfig';

@Module({
  imports: [
    PatientDetailsModule,TypeOrmModule.forRoot(pgConfig)
  ],
  controllers: [AppController],
  providers: [AppService],
=======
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
	],
	controllers: [],
	providers: [],
>>>>>>> origin/sabari_dev
})
export class AppModule {}
