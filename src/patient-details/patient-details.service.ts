import {
	BadRequestException,
	HttpException,
	HttpStatus,
	Injectable,
	InternalServerErrorException,
	NotFoundException,
} from '@nestjs/common';
import type { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import { Between, type Repository } from 'typeorm';
import type { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';

@Injectable()
export class PatientDetailsService {
	constructor(
		@InjectRepository(PatientEntity)
		private patientRepo: Repository<PatientEntity>,
	) {
		console.log('✅ Patient Repo injected:', !!this.patientRepo);
	}

	async findAll() {
		try {
			const patients = await this.patientRepo.find();
			return patients;
		} catch (error) {
			throw new HttpException(
				'Internal server down',
				HttpStatus.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async createPatientDetails(
		data: CreatePatientInfoDto,
	): Promise<PatientEntity> {
		try {
			var user = 'new_user';
			if (data.concerns === 'others') {
				user = 'new_user';
			} else {
				user = 'existing_user';
			}
			const newData = {
				...data,
				user,
			};
			const patient = this.patientRepo.create(newData); // prepare entity
			const savedPatientData = await this.patientRepo.save(patient);
			if (savedPatientData.user === 'new_user') {
				// here we update the status for new user 'booked' to 'submited'
				await this.patientRepo.update(
					{ patient_id: savedPatientData.patient_id },
					{ status: 'submited' },
				);
				const updatedFindData = await this.patientRepo.findOne({
					where: { patient_id: savedPatientData.patient_id },
				});

				if (!updatedFindData) {
					throw new HttpException('Patient not Found', HttpStatus.NOT_FOUND);
				}
				return updatedFindData;
			}

			return savedPatientData; // save to DB
		} catch (error) {
			throw new HttpException(
				'Patient not Found',
				HttpStatus.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async findOne(id: string) {
		const patient = await this.patientRepo.findOneBy({ patient_id: id });
		if (!patient) {
			throw new HttpException('Patient not Found', HttpStatus.NOT_FOUND);
		}
		return patient;
	}
	async findOneAndUpdate(id: string, updatePatientInfo) {
		const patient = await this.patientRepo.findOne({
			where: { patient_id: id },
		});

		if (!patient) {
			throw new Error(`Patient with id ${id} not found`);
		}
		if (updatePatientInfo.concerns === 'others') {
			return { message: 'you have to delete this appointment and book again' };
		}
		// Merge updates
		Object.assign(patient, updatePatientInfo);

		// Persist
		await this.patientRepo.save(patient);

		// Reload updated entity
		const updatedPatient = await this.patientRepo.findOne({
			where: { patient_id: id },
		});

		return { message: 'Patient details updated', updatedPatient };
	}
	async delete(id: string) {
		try {
			const patientToDelete = await this.patientRepo.delete(id);
			if (patientToDelete.affected === 0) {
				throw new HttpException('Patient not found', HttpStatus.NOT_FOUND);
			}
			return { message: `patient id ${id} was deleted` };
		} catch (error) {
			if (error instanceof HttpException) {
				throw error;
			}
			throw new HttpException(
				'Error fetching Patient',
				HttpStatus.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async getBookingByDate(date: string) {
		try {
			if (!date) {
				throw new BadRequestException('Date parameter is required');
			}
			const today = new Date(date);
			if (isNaN(today.getTime())) {
				throw new BadRequestException('Invalid Date Formate, use "YYYY-MM-DD');
			}
			today.setHours(0, 0, 0, 0);

			const tomorrow = new Date(date);
			tomorrow.setHours(23, 59, 59, 999);

			return this.patientRepo.find({
				where: { createdAt: Between(today, tomorrow) },
			});
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to fetch bookings',
			);
		}
	}

	async adminUpdate(id: string, dto: UpdatePatientDTOByAdmin) {
		try {
			const findToUpdate = await this.patientRepo.findOne({
				where: { patient_id: id },
			});
			if(!findToUpdate){
				throw new HttpException('patient not found',HttpStatus.INTERNAL_SERVER_ERROR)
			}
			Object.assign(findToUpdate , dto)
			await this.patientRepo.save(findToUpdate)
			const updatedDataByAdmin = await this.patientRepo.findOne({where: {patient_id: id}})
			return {message:"patient data is successfuly updated by admin", updatedDataByAdmin};
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'failed to update',
			);
		}
	}
}

// PatientEntity {
//   id: 'ebd0cba8-176b-45dd-8ee4-445ed1823cad',
//   name: 'sanjay',
//   user: 'new_user',
//   phone_number: 7339354512,
//   email: 'saan@gmail.com',
//   concerns: 'others',
//   additional_notes: 'sevior head problem ',
//   createdAt: 2025-09-07T08:54:40.778Z,
//   updatedAt: 2025-09-07T08:54:40.778Z,
//   file: undefined,
//   payment: 'UNPAID',
//   status: 'submited'
// }
