import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	UseGuards,
} from '@nestjs/common';
import { TestimonialService } from './testimonial.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('testimonials')
export class TestimonialController {
	constructor(private readonly testimonialService: TestimonialService) {}

	// Public list for frontend consumption
	@Get()
	findAll() {
		return this.testimonialService.findAll();
	}

	// Public single fetch
	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.testimonialService.findOne(id);
	}

	// Admin-only create
	@Post()
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	create(@Body() dto: CreateTestimonialDto) {
		return this.testimonialService.create(dto);
	}

	// Admin-only update
	@Patch(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	update(@Param('id') id: string, @Body() dto: UpdateTestimonialDto) {
		return this.testimonialService.update(id, dto);
	}

	// Admin-only delete
	@Delete(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles('admin', 'superadmin')
	remove(@Param('id') id: string) {
		return this.testimonialService.remove(id);
	}
}
