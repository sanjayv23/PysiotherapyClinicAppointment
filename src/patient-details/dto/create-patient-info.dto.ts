import { IsDefined, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, Min, MinLength, ValidateIf } from "class-validator";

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
    @IsDefined({ message: 'File must be provided when concerns is "oth"'})
    @IsNotEmpty({message:"you are choosen 'others' so you have to submit the file"})
    file:any
}