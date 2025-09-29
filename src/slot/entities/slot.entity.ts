import {
	Column,
	CreateDateColumn,
	Entity,
	OneToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';

@Entity()
export class Slot {
	@PrimaryGeneratedColumn('uuid')
	id: number;

	@Column({nullable: false})
	slot: string;

	@Column()
	date: Date;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	@Column({ default: false })
	isBooked: boolean;

	@OneToOne(() => AppointmentEntity, (appointment) => appointment.slot, {
		nullable: true,
	})
	appointment: AppointmentEntity;

	constructor(slot: Partial<Slot>) {
		Object.assign(this, slot);
	}
}
