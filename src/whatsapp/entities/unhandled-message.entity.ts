import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'unhandled_whatsapp_messages' })
export class UnhandledWhatsappMessage {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', nullable: true })
	userId: string | null;

	@Column({ type: 'uuid', nullable: true })
	appointmentId: string | null;

	@Column({ type: 'varchar', length: 32 })
	phoneNumber: string;

	@Column({ type: 'text' })
	message: string;

	@Column({ type: 'boolean', default: false })
	handled: boolean;

	@CreateDateColumn({ type: 'timestamp with time zone' })
	createdAt: Date;
}



