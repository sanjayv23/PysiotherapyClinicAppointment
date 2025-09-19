import { IsBoolean, IsEmail, IsInt, IsOptional, IsString } from "class-validator";

export class CreateUserDto {
    @IsString()
    name:string

    @IsString()
    phoneNumber : string

    @IsOptional()
    @IsEmail()
    email: string

    @IsString()
    @IsOptional()
    bdDate: string
    
    @IsString()
    @IsOptional()
    location: string
}
