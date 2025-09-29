import { IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateSlotDto } from './create-slot.dto';

export class CreateBulkSlotsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one slot is required' })
  @ValidateNested({ each: true })
  @Type(() => CreateSlotDto)
  slots: CreateSlotDto[];
}