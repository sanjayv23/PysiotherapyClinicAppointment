import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Billing } from './entities/billing.entity';
import { BillingItem } from './entities/billing-item.entity';
import { CreateBillingDto } from './dto/create-billing.dto';
import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';

@Injectable()
export class BillingService {
	constructor(
		@InjectRepository(Billing) private billingRepo: Repository<Billing>,
		@InjectRepository(BillingItem) private itemRepo: Repository<BillingItem>,
    @InjectRepository(PatientEntity) private patientRepo: Repository<PatientEntity > ,
    @InjectRepository(AppointmentEntity) private appointmentRepo: Repository<AppointmentEntity > 
	) {}

	async create(dto: CreateBillingDto) {
		const subtotal = dto.items.reduce((sum, item) => sum + item.amount, 0);
		const tax = dto.tax || 0;
		const total = subtotal + tax;
	
		const appointment = await this.appointmentRepo.findOneBy({
			appointment_id: dto.appointmentId,
		});
		const patient = await this.patientRepo.findOneBy({
			patient_id: dto.patientId,
		});

		if (!appointment || !patient) {
			throw new NotFoundException('Appointment or Patient not found');
		}

		const billing = this.billingRepo.create({
			appointment,
			patient,
			subtotal,
			tax,
			total,
			items: dto.items.map((i) => this.itemRepo.create(i)),
		});

		return this.billingRepo.save(billing);
	}

	async findAll() {
		return this.billingRepo.find();
	}

	async findOne(id: string) {
		return this.billingRepo.findOne({ where: { id } });
	}

	async markAsPaid(id: string) {
		await this.billingRepo.update(id, { isPaid: true });
		return this.findOne(id);
	}
}
