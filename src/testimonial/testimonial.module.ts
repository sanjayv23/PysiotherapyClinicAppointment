import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Testimonial } from './entities/testimonial.entity';
import { TestimonialService } from './testimonial.service';
import { TestimonialController } from './testimonial.controller';
import { SessionModule } from 'src/session/session.module';

@Module({
  imports: [TypeOrmModule.forFeature([Testimonial]), SessionModule],
  controllers: [TestimonialController],
  providers: [TestimonialService],
  exports: [TypeOrmModule, TestimonialService],
})
export class TestimonialModule {}