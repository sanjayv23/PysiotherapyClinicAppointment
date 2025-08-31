import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity()
export class PatientEntity{
    @PrimaryGeneratedColumn()
    id:number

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
}