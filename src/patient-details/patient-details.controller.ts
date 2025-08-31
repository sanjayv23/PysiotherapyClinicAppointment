import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { PatientDetailsService } from './patient-details.service';
import { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('patient-details')
export class PatientDetailsController {
  constructor(private  data: PatientDetailsService) {}
  @Get()
  hello() {
    return 'Hiiiii';
  }
  // @Get(':id')
  // findOne(@Param('id', ParseIntPipe) id: number) {
  //   return this.data.findOne(id);
  // }
  @Post()
  @UseInterceptors(FileInterceptor('file'))

  create(
    @Body() createPatientInfoDto: CreatePatientInfoDto,
    // @UploadedFile(
    //   new ParseFilePipe({
    //     validators:[
    //       new MaxFileSizeValidator({maxSize:4000000000000}),
    //       new FileTypeValidator({fileType:'image/jpeg'})
    //     ]
    //   })
    // )file:Express.Multer.File
    
  ) {
    return this.data.createPatientDetails(createPatientInfoDto);
  }
}
