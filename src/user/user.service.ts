import { Role } from './enum/role.enum';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { EntityManager } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
	constructor(
		@InjectRepository(User)
		private readonly userRepository: Repository<User>,
		private readonly entityManager: EntityManager,
	) {}

	create(createUserDto: CreateUserDto) {
		return 'This action adds a new user';
	}

	findAll() {
		return `This action returns all user`;
	}

	findOne(id: number) {
		return `This action returns a #${id} user`;
	}

	update(id: number, updateUserDto: UpdateUserDto) {
		return `This action updates a #${id} user`;
	}

	remove(id: number) {
		return `This action removes a #${id} user`;
	}

	async findByEmail(email: string) {
		return await this.userRepository.findOne({ where: { email } });
	}

	async findByPhoneNumber(phoneNumber: string) {
		return await this.userRepository.findOne({ where: { phoneNumber } });
	}

	async seedAdmins(params: {
		email: string;
		name: string;
		role: Role.ADMIN | Role.SUPERADMIN;
	}) {
		const { email, name, role } = params;
		const exists = await this.findByEmail(email);

		if (exists) {
			exists.name = name || exists.name;
			exists.role = role || exists.role;
			exists.email = email || exists.email;
			return this.userRepository.save(exists);
		}
		const createAdmin = this.userRepository.create({
			name,
			email,
			role,
		});
		return this.userRepository.save(createAdmin);
	}
}
