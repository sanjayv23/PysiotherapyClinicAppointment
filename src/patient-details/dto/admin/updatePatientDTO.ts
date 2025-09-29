import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export enum Status {
	COMPLETED = 'completed',
	SUBMITTED = 'submited', // Note: spelling correction? "submitted"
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
		message:
			'Status must be one of submited, approved, booked, completed, cancelled or in-progress',
	})
	status?: Status;
}
