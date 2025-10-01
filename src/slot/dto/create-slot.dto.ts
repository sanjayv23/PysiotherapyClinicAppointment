import { IsBoolean, IsDate, IsInt, IsOptional, IsString, Matches ,} from "class-validator";
import { Type } from 'class-transformer';
export class CreateSlotDto {
    @IsString()
    @Matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/, {
        message: 'slot must be in 24-hour HH:mm format (00:00-23:59)'
    })
    slot:string;

    @IsDate()
    
     @Type(() => Date)
    date:Date;

    @IsOptional()
    @IsBoolean()
    isBooked:boolean;

}
