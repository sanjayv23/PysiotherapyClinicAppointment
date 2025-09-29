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
import  { CreateBulkSlotsDto } from './dto/create-bulk-slots.dto';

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
	// Create multiple slots in bulk
	@Post('bulk-update')
	async createBulk(@Body() createBulkSlotsDto: CreateBulkSlotsDto) {
		console.log("cr",createBulkSlotsDto)
		return await this.slotService.createBulk(createBulkSlotsDto);
	}

	@Get('getUpcomingSlots')
	async getUpcomingSlots() {
		return this.slotService.getUpcomingSlots();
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
