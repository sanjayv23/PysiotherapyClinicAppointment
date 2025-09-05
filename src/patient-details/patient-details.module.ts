import { Module } from '@nestjs/common';
import { PatientDetailsController } from './patient-details.controller';
import { PatientDetailsService } from './patient-details.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';

@Module({
	imports: [TypeOrmModule.forFeature([PatientEntity])],
	controllers: [PatientDetailsController],
	providers: [PatientDetailsService],
	exports: [PatientDetailsService], // <-- export if other modules need it
})
export class PatientDetailsModule {}
