import { IsArray, IsNotEmpty, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class BillingItemDto {
	@IsNotEmpty()
	description: string;

	@IsNumber()
	amount: number;
}

export class CreateBillingDto {
	@IsNotEmpty()
	appointmentId: string;

	@IsNotEmpty()
	patientId: string;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => BillingItemDto)
	items: BillingItemDto[];
    
    @IsNumber()
    tax?: number;
}
