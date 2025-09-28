import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { BillingItem } from './billing-item.entity';
import { AppointmentEntity } from '../../patient-details/entities/appointment.entity';
import { PatientEntity } from '../../patient-details/entities/patient-data.entity';

@Entity()
export class Billing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => AppointmentEntity, (appointment) => appointment, {
  onDelete: "CASCADE",   // 👈 important
})
@JoinColumn({ name: "appointment_id" })
appointment: AppointmentEntity;



  @OneToMany(() => BillingItem, (item) => item.billing, { cascade: true, eager: true })
  items: BillingItem[];

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({ default: false })
  isPaid: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
