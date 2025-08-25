import { Injectable } from '@nestjs/common';
import { CreateOptDto } from './dto/create-opt.dto';
import { UpdateOptDto } from './dto/update-opt.dto';

@Injectable()
export class OptService {
	create(createOptDto: CreateOptDto) {
		return 'This action adds a new opt';
	}

	findAll() {
		return `This action returns all opt`;
	}

	findOne(id: number) {
		return `This action returns a #${id} opt`;
	}

	update(id: number, updateOptDto: UpdateOptDto) {
		return `This action updates a #${id} opt`;
	}

	remove(id: number) {
		return `This action removes a #${id} opt`;
	}
}
