import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	CreateDateColumn,
	UpdateDateColumn,
	ManyToOne,
	JoinColumn,
} from 'typeorm';
import { User } from 'src/user/entities/user.entity';

@Entity('sessions')
export class Session {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', length: 500, nullable: true })
	token: string;

	@Column({ type: 'uuid' })
	userId: string;

	@ManyToOne(() => User, { onDelete: 'CASCADE' })
	@JoinColumn({ name: 'userId' })
	user: User;

	@Column({ type: 'timestamp' })
	expiresAt: Date;

	@Column({ type: 'varchar', length: 45, nullable: true })
	ipAddress: string;

	@Column({ type: 'text', nullable: true })
	userAgent: string;

	@Column({ default: true })
	isActive: boolean;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	constructor(partial: Partial<Session>) {
		Object.assign(this, partial);
	}
}
