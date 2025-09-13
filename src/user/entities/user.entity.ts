import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	CreateDateColumn,
	UpdateDateColumn,
} from 'typeorm';
import {
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
	Length,
} from 'class-validator';
import { Role } from '../enum/role.enum';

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

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	constructor(partial: Partial<User>) {
		Object.assign(this, partial);
	}
}
