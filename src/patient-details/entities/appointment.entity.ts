import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
	Unique,
	UpdateDateColumn,
} from 'typeorm';
// import { PatientEntity } from './patient-data.entity';

import { User } from '../../user/entities/user.entity';
import { Slot } from 'src/slot/entities/slot.entity';
import { PatientEntity } from './patient-data.entity';
@Entity()
// @Unique(['user', 'appointmentDate'])
export class AppointmentEntity {
	@PrimaryGeneratedColumn('uuid')
	appointment_id: string;

	@ManyToOne(() => PatientEntity, (patient) => patient.appointments, {
		eager: true,
	})
	patient: PatientEntity;

	// @Column()
	// name:string

	// @Column()
	// phoneNumber: string

	// @Column()
	// email:string

	@Column()
	concerns: string;

	@Column()
	additional_notes: string;

	@Column({ default: 'submited' })
	status: 'submited' | 'approved' | 'booked' | 'completed' | 'in-progress' | 'cancelled';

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
