import { IsNotEmpty, IsString, ValidateIf, IsEmail, Matches, Length } from 'class-validator';

export class UnifiedOtpLoginDto {
	@IsNotEmpty()
	@IsString()
	@ValidateIf(o => !o.phoneNumber)
	@IsEmail({}, { message: 'Please provide a valid email address' })
	email?: string;

	@IsNotEmpty()
	@IsString()
	@ValidateIf(o => !o.email)
	@Matches(/^[\+]?[0-9\s\-\(\)]{7,20}$/, {
		message: 'Please provide a valid phone number (7-20 digits, may include +, spaces, hyphens, or parentheses)',
	})
	phoneNumber?: string;

	@IsNotEmpty()
	@IsString()
	@Length(6, 6, { message: 'OTP code must be 6 digits' })
	code: string;

	// Helper method to determine the contact type
	getContactType(): 'email' | 'phone' {
		return this.email ? 'email' : 'phone';
	}

	getContactValue(): string {
		return this.email || this.phoneNumber || '';
	}
}

