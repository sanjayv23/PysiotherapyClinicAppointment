import { IsEmail } from "class-validator";

export class RequestAdminOtpDto {
	@IsEmail()
	email: string;
}
