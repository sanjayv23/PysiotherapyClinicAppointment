import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { IsInt, IsOptional, IsString, Max, Min, Length } from 'class-validator';
import { User } from 'src/user/entities/user.entity';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Enforce one review per user with a unique userId
  @Column({ type: 'uuid', unique: true })
  userId: string;

  @ManyToOne(() => User, (user) => user.reviews, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comment?: string | null;

  @Column({ type: 'boolean', default: false })
  approved: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}