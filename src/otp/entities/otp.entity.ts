import {
	Column,
	CreateDateColumn,
	UpdateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('otps')
export class Otp {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', nullable: true })
	email: string | null;

	@Column({ type: 'varchar', nullable: true })
	phoneNumber: string | null;

	@Column()
	codeHash: string;

	@Column()
	channel: 'email' | 'sms';

	@Column({ type: 'timestamptz' })
	expiresAt: Date;

	@Column({ default: false })
	isUsed: boolean;

	@Column({ type: 'int', default: 0 })
	attempts: number;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	constructor(partial: Partial<Otp>) {
		Object.assign(this, partial);
	}
}
