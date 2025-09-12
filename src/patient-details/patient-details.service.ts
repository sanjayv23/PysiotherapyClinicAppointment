import {
	BadRequestException,
	HttpException,
	HttpStatus,
	Injectable,
	InternalServerErrorException,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import { AppointmentEntity } from './entities/appointment.entity';
import { Repository, Between } from 'typeorm';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { TwilioService } from 'src/notification/twilio.service';

@Injectable()
export class PatientDetailsService {
	constructor(
		@InjectRepository(PatientEntity)
		private patientRepo: Repository<PatientEntity>,
		@InjectRepository(AppointmentEntity)
		private appointmentRepo: Repository<AppointmentEntity>,
		private twilioService: TwilioService,
	) {}
	/** Get all patients */
	async findAll() {
		try {
			return await this.patientRepo.find({ relations: ['appointments'] });
		} catch (error) {
			throw new InternalServerErrorException('Failed to fetch patients');
		}
	}

	/** Create patient + appointment in one go */
	async createPatientDetails(data: CreatePatientInfoDto) {
		try {
			let user = data.concerns === 'others' ? 'new_user' : 'existing_user';

			// Step 1: Create Patient (if not exists)
			const patient = this.patientRepo.create({
				name: data.name,
				phone_number: data.phone_number,
				email: data.email,
				user,
			});
			const savedPatient = await this.patientRepo.save(patient);

			// Step 2: Create Appointment for this patient
			const appointment = this.appointmentRepo.create({
				patient: savedPatient,
				concerns: data.concerns,
				additional_notes: data.additional_notes,
				appointmentDate: data.appointmentDate,
				status: user === 'new_user' ? 'submited' : 'booked',
				payment: 'UNPAID',
			});
			const message = `user is booked their appointment`;
			// await this.twilioService.sendNotification(`+91${patient.phone_number.toString()}`,message) //sending sms to boooked user.
			return await this.appointmentRepo.save(appointment);
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to create patient & appointment',
			);
		}
	}

	/** Get patient by id */
	async findOne(id: string) {
		const patient = await this.patientRepo.findOne({
			where: { patient_id: id },
			relations: ['appointments'],
		});
		if (!patient) {
			throw new NotFoundException('Patient not found');
		}
		return patient;
	}

	/** Update patient basic info */
	async updatePatientInfo(id: string, updateData: Partial<PatientEntity>) {
		const patient = await this.patientRepo.findOne({
			where: { patient_id: id },
		});
		if (!patient) throw new NotFoundException('Patient not found');

		Object.assign(patient, updateData);
		return this.patientRepo.save(patient);
	}

	/** Delete patient (and cascade appointments if configured) */
	async delete(id: string) {
		const result = await this.patientRepo.delete(id);
		if (result.affected === 0) {
			throw new NotFoundException('Patient not found');
		}
		return { message: `Patient ${id} deleted` };
	}

	/** Get bookings for a given date */
	async getBookingByDate(date: string) {
		if (!date) throw new BadRequestException('Date parameter is required');
		const today = new Date(date);
		if (isNaN(today.getTime())) {
			throw new BadRequestException('Invalid date format, use YYYY-MM-DD');
		}

		today.setHours(0, 0, 0, 0);
		const endOfDay = new Date(today);
		endOfDay.setHours(23, 59, 59, 999);

		return this.appointmentRepo.find({
			where: { appointmentDate: Between(today, endOfDay) },
			relations: ['patient'],
			select: {
				appointment_id: true,
				appointmentDate: true,
				status: true,
				payment: true,
				patient: {
					name: true,
					phone_number: true,
					email: true,
				},
			},
		});
	}

	/** Admin updates patient record */
	async adminUpdate(id: string, dto: UpdatePatientDTOByAdmin) {
		const patient = await this.patientRepo.findOne({
			where: { patient_id: id },
		});
		if (!patient) {
			throw new NotFoundException('Patient not found');
		}
		Object.assign(patient, dto);
		return this.patientRepo.save(patient);
	}
}
