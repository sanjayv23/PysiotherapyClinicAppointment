import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

@Entity('testimonials')
export class Testimonial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 150)
  clientName: string;

  @Column({ type: 'varchar', length: 300, nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 300)
  clientBio?: string | null;

  @Column({ type: 'text' })
  @IsString()
  @IsNotEmpty()
  clientTestimonial: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}