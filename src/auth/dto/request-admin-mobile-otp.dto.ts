import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class RequestAdminMobileOtpDto {
	@IsNotEmpty()
	@IsString()
	@Matches(/^[\+]?[0-9\s\-\(\)]{7,20}$/, {
		message: 'Please provide a valid phone number (7-20 digits, may include +, spaces, hyphens, or parentheses)',
	})
	phoneNumber: string;
}
