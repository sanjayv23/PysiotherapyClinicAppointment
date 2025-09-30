import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	CreateDateColumn,
	UpdateDateColumn,
	OneToMany,
} from 'typeorm';
import {
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
	Length,
} from 'class-validator';
import { Role } from '../enum/role.enum';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';
import { Review } from 'src/review/entities/review.entity';

@Entity('users')
export class User {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', length: 100 })
	@IsString()
	@IsNotEmpty()
	@Length(3, 100)
	name: string;

	@Column({ unique: true, nullable: true })
	@IsOptional()
	phoneNumber: string;

	@IsOptional()
	@IsEmail({}, { message: 'Invalid email format' })
	@Column({ unique: true, nullable: true })
	email: string;

	@Column({ default: false })
	isOtpVerified: boolean;

	@Column({ type: 'enum', enum: Role, default: Role.USER })
	role: Role;

@OneToMany(() => AppointmentEntity, (appointment) => appointment.user)
	appointments: AppointmentEntity[];

	@OneToMany(() => Review, (review) => review.user)
	reviews: Review[];

	@Column({ type: 'date', nullable: true })
	@IsOptional()
	
	bdDate: Date;

	@Column({ nullable: true })
	@IsOptional()
	location: string;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	@Column({ type: 'varchar', nullable: true })
  currentConcern: string | null;

	@Column({ type: 'varchar', nullable: true })
	currentAppointmentDate: string | null	;

	@Column({ type: 'varchar', nullable: true })
	currentSlot: string | null;

	constructor(partial: Partial<User>) {
		Object.assign(this, partial);
	}
}
