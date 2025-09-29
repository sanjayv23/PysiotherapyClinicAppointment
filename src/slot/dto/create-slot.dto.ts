import { Type } from "class-transformer";
import { IsBoolean, IsDate, IsInt, IsOptional, IsString } from "class-validator";

export class CreateSlotDto {
    @IsString()
    slot:string;

    @IsDate()
    
     @Type(() => Date)
    date:Date;

    @IsOptional()
    @IsBoolean()
    isBooked:boolean;

}
