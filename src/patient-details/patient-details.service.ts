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
import { Repository, Between, EntityManager } from 'typeorm';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { TwilioService } from 'src/notification/twilio.service';
import { Slot } from 'src/slot/entities/slot.entity';
import dayjs from 'dayjs';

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
			return await this.patientRepo.find({ relations: ['appointments'] });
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
							patient: savedPatient,
							concerns: data.concerns,
							additional_notes: data.additional_notes,
							appointmentDate: new Date(data.appointmentDate),
							slot: targetSlot, // <-- Link the entire slot entity
							status: userType === 'new_user' ? 'submited' : 'booked',
							payment: 'UNPAID',
							user: { id: userId },
						},
					);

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
			relations: ['user'],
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
			relations: ['patient', 'slot'], // <-- Join the 'slot' relation here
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
	/** Cancel appointment by appointment ID */
	async cancelAppointment(appointmentId: string, userId: string) {
		return this.entityManager.transaction(
			async (transactionalEntityManager) => {
				try {
					// Step 1: Find the appointment
					const appointment = await transactionalEntityManager.findOne(
						AppointmentEntity,
						{
							where: { 
								appointment_id: appointmentId,
								user: { id: userId } // Ensure user can only cancel their own appointments
							},
							relations: ['slot', 'patient']
						}
					);

					if (!appointment) {
						throw new NotFoundException(
							'Appointment not found or you do not have permission to cancel this appointment.',
						);
					}

					// Step 2: Check if appointment can be cancelled
					if (appointment.status === 'completed') {
						throw new BadRequestException(
							'Cannot cancel a completed appointment.',
						);
					}

					// Step 3: Update appointment status to cancelled
					appointment.status = 'cancelled';
					await transactionalEntityManager.save(AppointmentEntity, appointment);

					// Step 4: Free up the slot
					if (appointment.slot) {
						appointment.slot.isBooked = false;
						await transactionalEntityManager.save(Slot, appointment.slot);
					}

					return {
						success: true,
						message: `Appointment for ${appointment.patient.name} on ${appointment.appointmentDate.toDateString()} at ${appointment.slot?.slot} has been cancelled successfully.`,
						appointmentId: appointment.appointment_id,
						patientName: appointment.patient.name,
						appointmentDate: appointment.appointmentDate,
						slot: appointment.slot?.slot
					};
				} catch (error) {
					if (error instanceof HttpException) throw error;
					throw new InternalServerErrorException(
						'Failed to cancel appointment',
					);
				}
			},
		);
	}

	/** Get user's appointments for cancellation */
	async getUserAppointments(userId: string) {
		try {
			const appointments = await this.appointmentRepo.find({
				where: { 
					user: { id: userId },
					status: 'booked' // Only show booked appointments that can be cancelled
				},
				relations: ['patient', 'slot'],
				select: {
					appointment_id: true,
					appointmentDate: true,
					status: true,
					concerns: true,
					patient: {
						name: true,
						phone_number: true,
					},
					slot: {
						slot: true,
					},
				},
				order: { appointmentDate: 'ASC' },
			});

			return appointments;
		} catch (error) {
			throw new InternalServerErrorException('Failed to fetch user appointments');
		}
	}

	/** Get appointment details by ID for validation */
	async getAppointmentById(appointmentId: string, userId: string) {
		try {
			const appointment = await this.appointmentRepo.findOne({
				where: { 
					appointment_id: appointmentId,
					user: { id: userId }
				},
				relations: ['patient', 'slot'],
				select: {
					appointment_id: true,
					appointmentDate: true,
					status: true,
					concerns: true,
					patient: {
						name: true,
						phone_number: true,
					},
					slot: {
						slot: true,
					},
				},
			});

			return appointment;
		} catch (error) {
			throw new InternalServerErrorException('Failed to fetch appointment details');
		}
	}

	/**
	 * Get available appointment dates for the next N days.
	 * A date is considered available if it has at least one unbooked slot.
	 * @param days The number of days to check from today.
	 * @returns A promise that resolves to an array of date strings in 'YYYY-MM-DD' format.
	 */
	async getAvailableDatesForNextDays(days: number): Promise<string[]> {
		const availableDates: string[] = [];
		const today = dayjs().startOf('day');

		for (let i = 0; i < days; i++) {
			const currentDate = today.add(i, 'day');
			const startOfDay = currentDate.toDate();
			const endOfDay = currentDate.endOf('day').toDate();

			const availableSlot = await this.slotRepo.findOne({
				where: {
					date: Between(startOfDay, endOfDay),
					isBooked: false,
				},
			});

			if (availableSlot) {
				availableDates.push(currentDate.format('YYYY-MM-DD'));
			}
		}
		return availableDates;
	}
	// async getAppointmentData(id:string){
	// 	try {
	// 		const appointment = await this.appointmentRepo.findOne({
	// 			where: { }})
	// }
}
