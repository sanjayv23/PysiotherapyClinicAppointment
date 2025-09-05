import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	FileTypeValidator,
	Get,
	InternalServerErrorException,
	MaxFileSizeValidator,
	Param,
	ParseFilePipe,
	ParseIntPipe,
	Patch,
	Post,
	Put,
	Query,
	UploadedFile,
	UseInterceptors,
	ValidationPipe,
} from '@nestjs/common';
import { PatientDetailsService } from './patient-details.service';
import { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdatePatientInfo } from './dto/update-patient-info.dto';
import { plainToInstance } from 'class-transformer';

@Controller('patient-details')
export class PatientDetailsController {
	constructor(private data: PatientDetailsService) {}
	@Get()
	findAll() {
		return this.data.findAll();
	}

	@Post()
	@UseInterceptors(FileInterceptor('file'))
	async create(
		@Body() createPatientInfoDto: CreatePatientInfoDto,
		// @UploadedFile(
		// 	new ParseFilePipe({
		// 		validators: [
		// 			new MaxFileSizeValidator({ maxSize: 4000000000000 }),
		// 			new FileTypeValidator({ fileType: 'image/jpeg' }),
		// 		],
		// 		fileIsRequired: false,
		// 	}),
		// )
		// file: Express.Multer.File,
	) {
		// createPatientInfoDto.file = file;
		const patient =await this.data.createPatientDetails(createPatientInfoDto);
		return {message :"You Successfully Submited Your Conern, Wait for sometime. You may book your appointment after admin approved your appointment", patient}
		
	}

	@Get()
	getBookingByDate(@Query('date') date?: string) {
		try {
			if (date) {
				return this.data.getBookingByDate(date);
			}
			return this.data.findAll();
		} catch (error) {
			throw new BadRequestException(error.message);
		}
	}

	@Get(':id')
	function(@Param('id') id: string) {
		return this.data.findOne(id);
	}

	@Patch(':id')
	update(
		@Param('id') id: string,
		@Body() updatePatientInfo: UpdatePatientInfo,
	) {
		try {
			return this.data.findOneAndUpdate(id, updatePatientInfo);
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'failed to Update data',
			);
		}
	}
	@Delete(':id')
	delete(@Param('id') id: string) {
		try {
			return this.data.delete(id);
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'failed to delete data',
			);
		}
	}
}
