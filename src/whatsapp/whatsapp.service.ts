import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnhandledWhatsappMessage } from './entities/unhandled-message.entity';

@Injectable()
export class WhatsappService {
	constructor(
		@InjectRepository(UnhandledWhatsappMessage)
		private readonly unhandledRepo: Repository<UnhandledWhatsappMessage>,
	) {}

	async recordUnhandledMessage(params: {
		userId?: string | null;
		appointmentId?: string | null;
		phoneNumber: string;
		message: string;
	}): Promise<UnhandledWhatsappMessage> {
		const entity = this.unhandledRepo.create({
			userId: params.userId ?? null,
			appointmentId: params.appointmentId ?? null,
			phoneNumber: params.phoneNumber,
			message: params.message,
			handled: false,
		});
		return this.unhandledRepo.save(entity);
	}

	async listUnhandledMessages(): Promise<UnhandledWhatsappMessage[]> {
		return this.unhandledRepo.find({ order: { createdAt: 'DESC' } });
	}
}
