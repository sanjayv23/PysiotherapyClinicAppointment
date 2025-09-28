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
import { Repository, Between, EntityManager, Brackets } from 'typeorm';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { TwilioService } from 'src/notification/twilio.service';
import { Slot } from 'src/slot/entities/slot.entity';
import { LoggerService } from 'src/logging/logger.service';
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
		private readonly loggerService: LoggerService,
	) {}
	/** Get all patients */
	async findAll() {
		this.loggerService.logBusinessEvent('Fetch all patients initiated', 'Patient', 'all');
		
		try {
			const patients = await this.patientRepo.find({ relations: ['appointments'] });
			
			this.loggerService.logBusinessEvent('All patients fetched successfully', 'Patient', 'all', {
				count: patients.length,
			});
			
			return patients;
		} catch (error) {
			this.loggerService.logError('Failed to fetch patients', {
				error: error.message,
				stack: error.stack,
			});
			
			throw new InternalServerErrorException('Failed to fetch patients');
		}
	}

	/** Create patient + appointment in one go */
	async createPatientDetails(data: CreatePatientInfoDto, userId: string) {
		return this.entityManager.transaction(
			async (transactionalEntityManager) => {
				try {
					// Step 1: Find the requested slot (date-only match to avoid timezone issues)
					const slotVariants = this.generateSlotVariants(data.appointmentSlot);
					const rangeLikes = this.generateRangeLikePatterns(data.appointmentSlot);
					const targetSlot = await transactionalEntityManager
						.createQueryBuilder(Slot, 'slot')
						.where('CAST(slot.date AS DATE) = :date', { date: data.appointmentDate })
						.andWhere(new Brackets((qb) => {
							qb.where('slot.slot IN (:...variants)', { variants: slotVariants });
							rangeLikes.forEach((like, idx) => {
								qb.orWhere(`slot.slot LIKE :like${idx}`, { [`like${idx}`]: like });
							});
						}))
						.getOne();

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
						email: data.email ?? '',
						user: userType,
					});
					// const savedPatient = await transactionalEntityManager.save(
					// 	PatientEntity,
					// 	patient,
					// );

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
					// Surface domain errors directly
					if (error instanceof HttpException) throw error;
					// Log unexpected errors and include cause for easier debugging
					// eslint-disable-next-line no-console
					console.error('Unexpected error creating patient & appointment:', error);
					throw new InternalServerErrorException(
						`Failed to create patient & appointment: ${error?.message ?? 'Unknown error'}`,
					);
				}
			},
		);
	}

	/** Create acceptable slot format variants to match DB */
	private generateSlotVariants(input: string): string[] {
		if (!input) return [];
		let s = input.trim();
		// Normalize dots to colon, collapse spaces
		s = s.replace(/\.+/g, ':').replace(/\s+/g, ' ').trim();
		// Ensure space before AM/PM
		s = s.replace(/\s*(AM|PM|am|pm)\s*$/, ' $1');

		// Extract parts
		const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM|am|pm)?$/);
		if (!m) return [input];
		const hour = parseInt(m[1], 10);
		const minute = m[2] ? parseInt(m[2], 10) : 0;
		const mer = (m[3] || 'AM').toUpperCase();
		const minuteStr = minute.toString().padStart(2, '0');

		const canonical = `${hour}:${minuteStr} ${mer}`; // 10:00 AM
		const noMinutes = `${hour} ${mer}`; // 10 AM
		const dotFormat = `${hour}.${minuteStr} ${mer}`; // 10.00 AM
		// Variants without meridiem (DB may store like "8:00")
		const noMeridiem = `${hour}:${minuteStr}`; // 10:00
		const hourOnly = `${hour}`; // 10
		const lowerCanon = `${hour}:${minuteStr} ${mer.toLowerCase()}`; // 10:00 am (in case stored lower)
		const lowerNoMin = `${hour} ${mer.toLowerCase()}`;
		const lowerDot = `${hour}.${minuteStr} ${mer.toLowerCase()}`;

		// Return unique variants
		return Array.from(new Set([
			canonical,
			noMinutes,
			dotFormat,
			noMeridiem,
			hourOnly,
			lowerCanon,
			lowerNoMin,
			lowerDot,
		]));
	}

	/** Generate LIKE patterns for range slots (e.g., "6:00-%", "6-%") */
	private generateRangeLikePatterns(input: string): string[] {
		if (!input) return [];
		let s = input.trim();
		s = s.replace(/\.+/g, ':').replace(/\s+/g, ' ').trim();
		s = s.replace(/\s*(AM|PM|am|pm)\s*$/, ''); // drop meridiem for pattern
		const m = s.match(/^(\d{1,2})(?::(\d{2}))?$/);
		if (!m) return [];
		const hour = parseInt(m[1], 10);
		const minute = m[2] ? m[2] : '00';
		const start1 = `${hour}:${minute}-%`;
		const start2 = `${hour}:%`;
		const start3 = `${hour}-%`;
		return Array.from(new Set([start1, start2, start3]));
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
				// patient: {
				// 	name: true,
				// 	phone_number: true,
				// 	email: true,
				// },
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
	// 			whe
	// re: { }})
	// }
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
