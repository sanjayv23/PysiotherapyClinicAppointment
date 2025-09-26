import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	Query,
} from '@nestjs/common';
import { SlotService } from './slot.service';
import { CreateSlotDto } from './dto/create-slot.dto';
import { UpdateSlotDto } from './dto/update-slot.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UseGuards } from '@nestjs/common';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles( 'admin', 'superadmin')
@Controller('slot')
export class SlotController {
	constructor(private readonly slotService: SlotService) {}

	@Post()
	async create(@Body() createSlotDto: CreateSlotDto) {
		return this.slotService.create(createSlotDto);
	}

	@Get()
	async findAll() {
		return this.slotService.findAll();
	}
  
    @Get('by-date')
    async findByDate(@Query('date') date: string) {
      return this.slotService.findByDate(date);
    }

	@Get(':id')
	async findOne(@Param('id') id: string) {
		return this.slotService.findOne(+id);
	}

	@Patch(':id')
	async update(@Param('id') id: string, @Body() updateSlotDto: UpdateSlotDto) {
		return this.slotService.update(id, updateSlotDto);
	}

	@Delete(':id')
	async remove(@Param('id') id: string) {
		return this.slotService.remove(id);
	}
}
