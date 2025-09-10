import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Slot {
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    timeSlot:string;

    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;

    @Column({default:false})
    isBooked:boolean;

    
    constructor(slot: Partial<Slot>){
        Object.assign(this,slot);
    }
}
