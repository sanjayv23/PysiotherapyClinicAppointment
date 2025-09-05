import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity()
export class PatientEntity{
    @PrimaryGeneratedColumn('uuid')
    id:string

    @Column()
    name:string

    @Column()
    user:string

    @Column({ type: 'bigint' })
    phone_number: number

    @Column()
    email: string

    @Column()
    concerns: string

    @Column()
    additional_notes: string

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date

    @Column({default:"UNPAID"})
    payment: "PAID" | "UNPAID"

    @Column({default: "submited"})
    status : "submited" | "approved" | "upcoming" | "completed"
}