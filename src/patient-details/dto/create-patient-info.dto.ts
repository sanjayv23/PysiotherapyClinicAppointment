import { IsEmail, IsInt, IsOptional, IsString, Min, MinLength } from "class-validator";

export class CreatePatientInfoDto{
    @IsString()
    @MinLength(3)
    name : string

    @IsOptional()
    @IsInt()
    phone_number : number

    @IsOptional()
    @IsEmail()
    email:string

    @IsString()
    concerns :string

    @IsOptional()
    @IsString()
    additional_notes : string

    @IsOptional()
    files?:string

}