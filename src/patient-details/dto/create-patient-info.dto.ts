import {
	IsDefined,
	IsEmail,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	MinLength,
	ValidateIf,
	IsDateString,
} from 'class-validator';

export class CreatePatientInfoDto {
	// 🟢 Patient Info
	@IsString()
	@MinLength(3)
	@IsNotEmpty()
	name: string;

	@IsInt()
	@IsNotEmpty()
	phone_number: number;

	@IsOptional()
	@IsEmail()
	email?: string;

	// 🟢 Appointment Info
	@IsString()
	@IsNotEmpty()
	concerns: string;

	@IsOptional()
	@IsString()
	additional_notes?: string;

	@IsDefined()
	@IsDateString(
		{ strict: true },
		{ message: 'appointmentDate must be in YYYY-MM-DD or ISO format' },
	)
	appointmentDate: string;

	@IsString()
	appointmentSlot: string;

	// 🟢 Extra (if concerns == 'others')
	@ValidateIf((obj) => obj.concerns === 'others')
	file?: any;
}
