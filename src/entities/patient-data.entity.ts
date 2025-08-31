import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";


@Entity()
export class PatientEntity{
    @PrimaryGeneratedColumn()
    id:number

    @Column()
    name:string

    @Column({ type: 'bigint' })
    phone_number: number

    @Column()
    email: string

    @Column()
    concerns: string

    @Column()
    additional_notes: string


}