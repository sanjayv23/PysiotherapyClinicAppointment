import { Injectable } from '@nestjs/common';
import { CreateSlotDto } from './dto/create-slot.dto';
import { UpdateSlotDto } from './dto/update-slot.dto';
import { Between, EntityManager, Repository } from 'typeorm';
import { Slot } from './entities/slot.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SlotService {
	constructor(
		@InjectRepository(Slot)
		private readonly slotsRepository: Repository<Slot>,
		private readonly entityManger: EntityManager,
	) {}

	async create(createSlotDto: CreateSlotDto) {
		const checkSlotInDb = await this.slotsRepository.findOneBy({
			slot: createSlotDto.slot,
			date: createSlotDto.date, // make sure 'slot' is actually a column in your entity
		});
		if (checkSlotInDb) {
			return { message: 'Slot already exists', slot: checkSlotInDb };
		} else {
			const slot = this.slotsRepository.create(createSlotDto); // safer than `new Slot()`
			await this.slotsRepository.save(slot);

			return { message: 'Slot was added successfully', slot };
		}
	}

	findAll() {
		return this.slotsRepository.find();
	}

	findOne(id: number) {
		return this.slotsRepository.findOneBy({ id });
	}
	findByDate(targetDate: string) {
		const startOfDay = new Date(`${targetDate}T00:00:00.000Z`);
		const endOfDay = new Date(`${targetDate}T23:59:59.999Z`);

		return this.slotsRepository.find({
			where: {
				date: Between(startOfDay, endOfDay),
			},
		});
	}

	findAvailableByDate(targetDate: string) {
		const startOfDay = new Date(`${targetDate}T00:00:00.000Z`);
		const endOfDay = new Date(`${targetDate}T23:59:59.999Z`);

		return this.slotsRepository.find({
			where: {
				date: Between(startOfDay, endOfDay),
				isBooked: false,
			},
			order: { date: 'ASC' },
		});
	}

	update(id: string, updateSlotDto: UpdateSlotDto) {
		return this.slotsRepository.update(id, updateSlotDto);
	}

	remove(id: string) {
		return this.slotsRepository.delete(id);
	}
}
