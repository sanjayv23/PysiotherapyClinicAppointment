import { IsBoolean, IsDate, IsInt, IsOptional, IsString } from "class-validator";

export class CreateSlotDto {
    @IsString()
    slot:string;

    @IsDate()
    date:Date;

    @IsOptional()
    @IsBoolean()
    isBooked:boolean;

}
