import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsDate, IsNotEmpty, IsString, Length } from 'class-validator';

@Entity('announcements')
export class Announcement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  text: string;

  @Column({ type: 'date' })
  @IsDate()
  startDate: Date;

  @Column({ type: 'date' })
  @IsDate()
  endDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}