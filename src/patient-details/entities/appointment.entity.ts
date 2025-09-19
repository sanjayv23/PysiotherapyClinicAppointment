import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { PatientEntity } from "./patient-data.entity";

@Entity()
export class AppointmentEntity {
  @PrimaryGeneratedColumn('uuid')
  appointment_id: string;

  @ManyToOne(() => PatientEntity, (patient) => patient.appointments, { eager: true })
  patient: PatientEntity;

  @Column()
  concerns: string;

  @Column()
  additional_notes: string;

  @Column({ default: "submited" })
  status: "submited" | "approved" | "booked" | "completed";

  @Column({ default: "UNPAID" })
  payment: "PAID" | "UNPAID";

  @Column()
  appointmentDate: Date;

  // @Column()
  // slotNo: string

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
