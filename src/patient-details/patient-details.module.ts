import { Module } from '@nestjs/common';
import { PatientDetailsController } from './patient-details.controller';
import { PatientDetailsService } from './patient-details.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import { AppointmentEntity } from './entities/appointment.entity';
import { TwilioService } from 'src/notification/twilio.service';

@Module({
	imports: [TypeOrmModule.forFeature([PatientEntity, AppointmentEntity])],
	controllers: [PatientDetailsController],
	providers: [PatientDetailsService,TwilioService],
	exports: [PatientDetailsService,TypeOrmModule], // <-- export if other modules need it
})
export class PatientDetailsModule {}
