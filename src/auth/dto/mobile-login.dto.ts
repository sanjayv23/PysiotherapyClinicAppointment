import { IsNotEmpty, IsString, Matches, Length } from 'class-validator';

export class MobileLoginDto {
	@IsNotEmpty()
	@IsString()
	@Matches(/^[\+]?[0-9\s\-\(\)]{7,20}$/, {
		message: 'Please provide a valid phone number (7-20 digits, may include +, spaces, hyphens, or parentheses)',
	})
	phoneNumber: string;

	@IsNotEmpty()
	@IsString()
	@Length(6, 6, { message: 'OTP code must be 6 digits' })
	code: string;
}
