// import { IsString } from "class-validator";
// import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


// @Entity()
// export class PatientEntity{
//     @PrimaryGeneratedColumn('uuid')
//     patient_id:string

//     @Column()
//     name:string

//     @Column()
//     user:string

//     @Column({ type: 'bigint' })
//     phone_number: number

//     @Column()
//     email: string

//     @Column()
//     concerns: string

//     @Column()
//     additional_notes: string

//     @CreateDateColumn()
//     createdAt:Date;

//     @UpdateDateColumn()
//     updatedAt:Date

//     // @Column({type: 'bytea', nullable:true})
//     // file?:string

//     @Column({default:"UNPAID"})
//     payment: "PAID" | "UNPAID"

//     @Column({default: "booked"})
//     status : "submited" | "approved" | "booked" | "completed"
// }
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, OneToMany, ManyToOne } from "typeorm";
import { AppointmentEntity } from "./appointment.entity";
import { User } from '../../user/entities/user.entity';
@Entity()
export class PatientEntity {
  @PrimaryGeneratedColumn('uuid')
  patient_id: string;

  @Column()
  name: string;

  @Column({ type: 'bigint' })
  phone_number: number;

  @Column()
  user: string;   // "new_user" | "existing_user"

  


  @Column()
  email: string;

  @OneToMany(() => AppointmentEntity, (appointment) => appointment.patient)
  appointments: AppointmentEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;


}
