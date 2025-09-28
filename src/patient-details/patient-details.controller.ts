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
import { UpdatePatientDTOByAdmin } from './dto/admin/updatePatientDTO';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('patient-details')
export class PatientDetailsController {
	constructor(private data: PatientDetailsService) {}
	@Get('all')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	findAll() {
		return this.data.findAll();
	}

	@Post()
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('user', 'admin', 'superadmin')
	@Throttle({ default: { limit: 1, ttl: 60 } })
	@UseInterceptors(FileInterceptor('file'))
	async create(
		@Body() createPatientInfoDto: CreatePatientInfoDto,
		@Req() req: Request,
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
		// console.log('Client IP:', req.ip)
		// console.log('Client IP:', req.ips)
		// console.log('Forwarded for:', req.headers['x-forwarded-for']);
		const userId = (req as any).user.id;
		const patient = await this.data.createPatientDetails(
			createPatientInfoDto,
			userId,
		);
		return {
			message:
				'You Successfully Submited Your Conern, Wait for sometime. You may book your appointment after admin approved your appointment',
			patient,
			success: true,
		};
	}

	@Get('admin')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	getBookingByDate(@Query('date') date: string) {
		try {
			return this.data.getBookingByDate(date);
		} catch (error) {
			throw new BadRequestException(error.message);
		}
	}
	@Get('live-status')
	getUserStatus(){
		return this.data.findNextUpcomingSlot()
	}

	@Get(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('user', 'admin', 'superadmin')
	function(@Param('id') id: string) {
		return this.data.findOne(id);
	}

	@Patch(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('user', 'admin', 'superadmin')
	update(
		@Param('id') id: string,
		@Body() updatePatientInfo: UpdatePatientInfo,
	) {
		try {
			return this.data.updatePatientInfo(id, updatePatientInfo);
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'failed to Update data',
			);
		}
	}
	@Delete('admin/:id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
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
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	updateByAdmin(@Param('id') id: string, @Body() dto: UpdatePatientDTOByAdmin) {
		return this.data.adminUpdate(id, dto);
	}

	@Delete('cancel/:id')
	@UseGuards(JwtAuthGuard,RolesGuard)
	@Roles('user','admin','superadmin')
	cancelBooking(@Param('id') id:string){
		return this.data.cancelBooking(id)
	}

	
}
