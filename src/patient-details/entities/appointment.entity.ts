import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { PatientEntity } from './patient-data.entity';

import { User } from '../../user/entities/user.entity';
import { Slot } from 'src/slot/entities/slot.entity';
@Entity()
export class AppointmentEntity {
	@PrimaryGeneratedColumn('uuid')
	appointment_id: string;

	@ManyToOne(() => PatientEntity, (patient) => patient.appointments, {
		eager: true,
	})
	patient: PatientEntity;

	@Column()
	concerns: string;

	@Column()
	additional_notes: string;

	@Column({ default: 'submitted' })
	status: 'submitted' | 'approved' | 'booked' | 'completed' | 'cancelled';

	@Column({ default: 'UNPAID' })
	payment: 'PAID' | 'UNPAID';

	@Column()
	appointmentDate: Date;

	@OneToOne(() => Slot, (slot) => slot.appointment,{ eager: true })
	@JoinColumn()
	slot: Slot;
	// Link appointment → user
	@ManyToOne(() => User, (user) => user.appointments, { onDelete: 'CASCADE',eager: true })
	user: User;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}
