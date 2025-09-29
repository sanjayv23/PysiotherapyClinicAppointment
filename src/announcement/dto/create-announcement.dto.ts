import { IsDateString, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateAnnouncementDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  text: string;

  @IsDateString()
  startDate: string; // ISO date string (YYYY-MM-DD)

  @IsDateString()
  endDate: string; // ISO date string (YYYY-MM-DD)
}