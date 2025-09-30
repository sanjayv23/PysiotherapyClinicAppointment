import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export enum Status {
	COMPLETED = 'completed',
	SUBMITTED = 'submitted', // Note: spelling correction? "submitted"
	BOOKED = 'booked',
	APPROVED = 'approved',
	IN_PROGRESS = 'in-progress',
	CANCELLED = 'cancelled',
}

export enum Payment {
	PAID = 'paid',
	UNPAID = 'unpaid',
}

export class UpdatePatientDTOByAdmin {
	@IsOptional()
	@Transform(({ value }) => value ?? Payment.UNPAID)
	@IsEnum(Payment, { message: 'Payment must be either paid or unpaid' })
	payment?: Payment;

	@IsOptional()
	@Transform(({ value }) => value ?? Status.SUBMITTED)
	@IsEnum(Status, {
		message: 'Status must be one of submitted, approved, booked, completed',
	})
	status?: Status;
}
