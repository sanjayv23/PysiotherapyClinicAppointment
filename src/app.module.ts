import { Module } from '@nestjs/common';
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
})
export class AppModule {}
