import { Module } from '@nestjs/common';
import { PatientDetailsController } from './patient-details.controller';
import { PatientDetailsService } from './patient-details.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import { AppointmentEntity } from './entities/appointment.entity';
import { TwilioService } from 'src/notification/twilio.service';
import { SessionService } from 'src/session/session.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { SessionModule } from 'src/session/session.module';
import { Slot } from 'src/slot/entities/slot.entity';

@Module({
	imports: [
		TypeOrmModule.forFeature([PatientEntity, AppointmentEntity, Slot]),
		SessionModule,
	],
	controllers: [PatientDetailsController],
	providers: [PatientDetailsService, TwilioService],
	exports: [PatientDetailsService, TypeOrmModule], // <-- export if other modules need it
})
export class PatientDetailsModule {}
