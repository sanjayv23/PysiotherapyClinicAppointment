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
	Req,
	UploadedFile,
	UseGuards,
	UseInterceptors,
	ValidationPipe,
} from '@nestjs/common';
import { PatientDetailsService } from './patient-details.service';
import { CreatePatientInfoDto } from './dto/create-patient-info.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdatePatientInfo } from './dto/update-patient-info.dto';
import { plainToInstance } from 'class-transformer';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import  { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { RolesGuard } from 'src/common/guards/roles.guard';

@Controller('patient-details')
export class PatientDetailsController {
	constructor(private data: PatientDetailsService) {}
	@Get('admin')
	@UseGuards(new RolesGuard('admin'))
	findAll() {
		return this.data.findAll();
	}

	@Post()
	@Throttle({default : {limit: 1,ttl:60}})
	@UseInterceptors(FileInterceptor('file'))
	async create(
		@Body() createPatientInfoDto: CreatePatientInfoDto,
		@Req() req: Request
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
		console.log('Client IP:', req.ip)
		console.log('Client IP:', req.ips)
		console.log('Forwarded for:', req.headers['x-forwarded-for']);
		const patient =await this.data.createPatientDetails(createPatientInfoDto);
		return {message :"You Successfully Submited Your Conern, Wait for sometime. You may book your appointment after admin approved your appointment", patient}
		
	}

	@Get('admin')
	@UseGuards(new RolesGuard('admin'))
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
	@Delete('admin/:id')
	@UseGuards(new RolesGuard('admin'))
	delete(@Param('id') id: string) {
		try {
			return this.data.delete(id);
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'failed to delete data',
			);
		}
	}
	@Patch('admin/:id')
	@UseGuards(new RolesGuard('admin'))
	updateByAdmin(@Param('id') id:string , @Body() dto: UpdatePatientDTOByAdmin ){
		return this.data.adminUpdate(id, dto)
	}
}
