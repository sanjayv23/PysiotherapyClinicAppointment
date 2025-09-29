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
import { Repository, Between, EntityManager, MoreThan, Not } from 'typeorm';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { TwilioService } from 'src/notification/twilio.service';
import { Slot } from 'src/slot/entities/slot.entity';

@Injectable()
export class PatientDetailsService {
	constructor(
		@InjectRepository(PatientEntity)
		private patientRepo: Repository<PatientEntity>,
		@InjectRepository(AppointmentEntity)
		private appointmentRepo: Repository<AppointmentEntity>,
		@InjectRepository(Slot)
		private slotRepo: Repository<Slot>,
		private entityManager: EntityManager,
	) {}
	/** Get all patients */
	async findAll() {
		try {
			return await this.appointmentRepo.find({ relations: ['user'] });
		} catch (error) {
			throw new InternalServerErrorException('Failed to fetch patients');
		}
	}

	/** Create patient + appointment in one go */
	async createPatientDetails(data: CreatePatientInfoDto, userId: string) {
		return this.entityManager.transaction(
			async (transactionalEntityManager) => {
				try {
					// Step 1: Find the requested slot
					const startOfDay = new Date(`${data.appointmentDate}T00:00:00.000Z`);
					const endOfDay = new Date(`${data.appointmentDate}T23:59:59.999Z`);

					const targetSlot = await transactionalEntityManager.findOne(Slot, {
						where: {
							date: Between(startOfDay, endOfDay),
							slot: data.appointmentSlot,
						},
					});

					if (!targetSlot) {
						throw new NotFoundException(
							'The requested appointment slot does not exist.',
						);
					}

					if (targetSlot.isBooked) {
						throw new BadRequestException(
							'This appointment slot is already booked.',
						);
					}

					// Step 2: Mark the slot as booked
					targetSlot.isBooked = true;
					await transactionalEntityManager.save(Slot, targetSlot);

					// Step 3: Create Patient
					const userType =
						data.concerns === 'others' ? 'new_user' : 'existing_user';
					const patient = transactionalEntityManager.create(PatientEntity, {
						name: data.name,
						phone_number: data.phone_number,
						email: data.email,
						user: userType,
					});
					const savedPatient = await transactionalEntityManager.save(
						PatientEntity,
						patient,
					);

					// Step 4: Create Appointment and link the slot
					const appointment = transactionalEntityManager.create(
						AppointmentEntity,
						{
							concerns: data.concerns,
							additional_notes: data.additional_notes,
							appointmentDate: new Date(data.appointmentDate),
							slot: targetSlot, // <-- Link the entire slot entity
							status: userType === 'new_user' ? 'submited' : 'booked',
							payment: 'UNPAID',
							user: { id: userId },
							patient: savedPatient, 
						},
					);
					console.log('appointment', appointment);

					return await transactionalEntityManager.save(
						AppointmentEntity,
						appointment,
						
					);
				} catch (error) {
					if (error instanceof HttpException) throw error;
					throw new InternalServerErrorException(
						'Failed to create patient & appointment',
					);
				}
			},
		);
	}

	/** Get patient by id */
	async findOne(id: string) {
		const appointments = await this.appointmentRepo.find({
			where: { user: { id } },
		});

		if (!appointments || appointments.length === 0) {
			throw new NotFoundException('No appointments found for this user');
		}
		return appointments;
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
		console.log('date', date);
		if (!date) throw new BadRequestException('Date parameter is required');

		// Use UTC-based date range to avoid timezone issues
		const startOfDay = new Date(`${date}T00:00:00.000Z`);
		const endOfDay = new Date(`${date}T23:59:59.999Z`);

		if (isNaN(startOfDay.getTime())) {
			throw new BadRequestException('Invalid date format, use YYYY-MM-DD');
		}

		return this.appointmentRepo.find({
			where: { appointmentDate: Between(startOfDay, endOfDay) },
			relations: ['slot'], // <-- Join the 'slot' relation here
			select: {
				appointment_id: true,
				appointmentDate: true,
				slot: {
					slot: true,
					date: true,
				},
				status: true,
				payment: true,
				concerns: true,
				additional_notes: true,
				patient: {
					name: true,
					phone_number: true,
					email: true,
				},
			},
			order: { appointmentDate: 'ASC' },
		});
	}

	/** Admin updates patient record */
	async adminUpdate(id: string, dto: UpdatePatientDTOByAdmin) {
		const patient = await this.appointmentRepo.findOne({
			where: { appointment_id: id },
		});
		if (!patient) {
			throw new NotFoundException('Patient not found');
		}
		Object.assign(patient, dto);
		return this.appointmentRepo.save(patient);
	}
	async cancelBooking(id: string) {
		try {
			const patient = await this.appointmentRepo.findOne({
				where: { appointment_id: id },
			});
			await this.appointmentRepo.delete({
				appointment_id: patient?.appointment_id,
			});
			// await this.patientRepo.delete({
			// 	patient_id: patient?.patient.patient_id,
			// });
			await this.slotRepo.update(
				{ slot: patient?.slot.slot }, // condition
				{
					isBooked: false,
				},
			);
			return { message: 'Patient cancelled their appointment successfully' };
		} catch (error) {
			throw new BadRequestException(error.message);
		}
	}
	async findAllStatus() {
		const appointments = await this.appointmentRepo.find({
			relations: ['slot'],
		});
		return appointments.map((a) => ({
			slot: a.slot,
			status: a.status,
		}));
	}
	async findNextUpcomingSlot() {
		const now = new Date();
		const startOfToday = new Date(
			now.getFullYear(),
			now.getMonth(),
			now.getDate(),
		); // Start of today, e.g., 2023-10-27 00:00:00
		const currentTime = now.toTimeString().slice(0, 5); // Get current time in HH:MM format

		const appointments = await this.appointmentRepo.find({
			relations: ['slot'],
			where: [
				{
					status: Not('completed'), // exclude completed
					slot: {
						date: MoreThan(startOfToday),
					},
				},
				{
					status: Not('completed'), // exclude completed
					slot: {
						date: Between(
							startOfToday,
							new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1),
						),
						slot: MoreThan(currentTime),
					},
				},
			],
			order: {
				slot: {
					date: 'ASC',
					slot: 'ASC',
				},
			},
		});

		// Return only the first upcoming slot
		if (appointments.length > 0) {
			return {
				slot: appointments[0].slot,
				status: appointments[0].status,
			};
		}

		return null; // No upcoming slots
	}
}
