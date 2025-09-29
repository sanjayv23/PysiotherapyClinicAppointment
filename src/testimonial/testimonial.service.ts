import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Testimonial } from './entities/testimonial.entity';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import { LoggerService } from 'src/logging/logger.service';

@Injectable()
export class TestimonialService {
  constructor(
    @InjectRepository(Testimonial)
    private readonly testimonialRepo: Repository<Testimonial>,
    private readonly logger: LoggerService,
  ) {}

  async create(dto: CreateTestimonialDto) {
    const entity = this.testimonialRepo.create(dto);
    const saved = await this.testimonialRepo.save(entity);
    this.logger.logBusinessEvent('Testimonial created', 'Testimonial', saved.id, {
      clientName: saved.clientName,
    });
    return saved;
  }

  async findAll() {
    const items = await this.testimonialRepo.find({ order: { createdAt: 'DESC' } });
    this.logger.info('Fetched testimonials', { category: 'business', count: items.length });
    return items;
  }

  async findOne(id: string) {
    const entity = await this.testimonialRepo.findOne({ where: { id } });
    if (!entity) {
      this.logger.logError('Testimonial not found', { entity: 'Testimonial', entityId: id });
      throw new NotFoundException('Testimonial not found');
    }
    this.logger.logBusinessEvent('Fetched testimonial', 'Testimonial', id, { clientName: entity.clientName });
    return entity;
  }

  async update(id: string, dto: UpdateTestimonialDto) {
    const entity = await this.findOne(id);
    const before = { ...entity };
    Object.assign(entity, dto);
    const updated = await this.testimonialRepo.save(entity);
    this.logger.logBusinessEvent('Updated testimonial', 'Testimonial', id, {
      clientName: updated.clientName,
      changed: Object.keys(dto),
    });
    return updated;
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.testimonialRepo.remove(entity);
    this.logger.logBusinessEvent('Deleted testimonial', 'Testimonial', id, { clientName: entity.clientName });
    return { message: `Testimonial ${id} deleted` };
  }
}
