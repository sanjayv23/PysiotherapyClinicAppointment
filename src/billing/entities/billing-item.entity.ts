import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Billing } from './billing.entity';

@Entity()
export class BillingItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Billing, (billing) => billing.items, { onDelete: 'CASCADE' })
  billing: Billing;

  @Column()
  description: string;   // e.g. "Consultation Fee"

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;
}
