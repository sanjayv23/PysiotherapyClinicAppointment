import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';

export type ReminderType = 'DAY_BEFORE' | 'DAY_OF_8AM' | 'HOUR_BEFORE';

@Entity('reminders')
@Unique('UQ_reminder_appointment_type', ['appointment', 'type'])
export class ReminderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AppointmentEntity, { eager: true, onDelete: 'CASCADE' })
  @Index()
  appointment: AppointmentEntity;

  @Column({ type: 'varchar' })
  type: ReminderType;

  @Column({ type: 'boolean', default: false })
  sent: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  sentAt: Date | null;
}


