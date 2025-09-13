import { IsEmail } from "class-validator";

export class RequestUserOtpDto {
	@IsEmail()
	email: string;
}
