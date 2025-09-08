import { IsDefined, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Min, MinLength, ValidateIf } from "class-validator";
import { PrimaryGeneratedColumn } from "typeorm";

export class CreatePatientInfoDto{
  
    @IsString()
    @MinLength(3)
    name : string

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

    @ValidateIf((obj)=>obj.concerns === 'others')
    file?:any
}