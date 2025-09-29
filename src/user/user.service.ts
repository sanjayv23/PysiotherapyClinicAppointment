import { Role } from './enum/role.enum';
import {
	BadRequestException,
	Injectable,
	InternalServerErrorException,
} from '@nestjs/common';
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
	isValidDate(dateString: string) {
		// Regex for yyyy-mm-dd
		const regex = /^\d{4}-\d{2}-\d{2}$/;
		if (!regex.test(dateString)) {
			return false;
		}

		const date = new Date(dateString);
		const timestamp = date.getTime();

		if (isNaN(timestamp)) {
			return false; // invalid date (like 2025-13-40)
		}

		// Ensure the input matches after parsing (e.g., 2025-02-30 → invalid)
		const [year, month, day] = dateString.split('-').map(Number);
		return (
			date.getUTCFullYear() === year &&
			date.getUTCMonth() + 1 === month &&
			date.getUTCDate() === day
		);
	}

	async create(createUserDto: CreateUserDto) {
		console.log('create',createUserDto)
		const existingUser = await this.userRepository.findOne({
			where: [
				{ phoneNumber: createUserDto.phoneNumber },
				{ email: createUserDto.email },
			],
		});
		if (!this.isValidDate(createUserDto.bdDate)) {
			throw new BadRequestException('Date should be in yyyy-mm-dd format');
		}

		if (existingUser) {
			if (existingUser.phoneNumber === createUserDto.phoneNumber) {
				throw new BadRequestException('Phone number already registered');
			}
			if (existingUser.email === createUserDto.email) {
				throw new BadRequestException('Email already registered');
			}
		}

		const payload = this.userRepository.create(createUserDto);
		await this.userRepository.save(payload);
		return { message: 'user details is registered', payload };
	}

	findAll() {
		try {
			return this.userRepository.find();
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to fetch users',
			);
		}
	}

	async findOne(id: string) {
		try {
			const user = await this.userRepository.findOne({ where: { id: id } ,relations:['appointments']});
			console.log(user);
			if (!user) {
				throw new BadRequestException('user Id is not exist in DB');
			}
			return user;
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to fetch user',
			);
		}
	}

	async update(id: string, updateUserDto: UpdateUserDto) {
		try {
			const user = await this.userRepository.findOne({ where: { id } });
			if (!user) {
				throw new BadRequestException('User ID does not exist in DB');
			}

			await this.userRepository.update(id, updateUserDto);

			const updatedUser = await this.userRepository.findOne({ where: { id } });
			return { message: 'User updated successfully', updatedUser };
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to update user',
			);
		}
	}

	async remove(id: string) {
		try {
			const user = await this.userRepository.findOne({ where: { id } });
			if (!user) {
				throw new BadRequestException('User ID does not exist in DB');
			}

			await this.userRepository.delete(id);
			return { message: 'User deleted successfully', id };
		} catch (error) {
			throw new InternalServerErrorException(
				error.message || 'Failed to delete user',
			);
		}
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

	async updateConversationState(
		phoneNumber: string,
		updates: Partial<User>,
	): Promise<User> {
		const user = await this.findByPhoneNumber(phoneNumber);
		if (!user) throw new Error('User not found');

		Object.assign(user, updates);
		return this.userRepository.save(user);
	}

	async getConversationState(phoneNumber: string): Promise<Partial<User>> {
		const user = await this.findByPhoneNumber(phoneNumber);
		if (!user) throw new Error('User not found');
		return {
			currentConcern: user.currentConcern,
			currentAppointmentDate: user.currentAppointmentDate,
			currentSlot: user.currentSlot,
		};
	}

	async clearConversationState(phoneNumber: string): Promise<User> {
		return this.updateConversationState(phoneNumber, {
			currentConcern: null,
			currentAppointmentDate: null,
			currentSlot: null,
		});
	}
}
