import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class AdminLoginDto {
	@IsEmail()
	@IsNotEmpty()
	email: string;

	@IsString()
	@IsNotEmpty()
	@Length(6, 6)
	code: string;
}
