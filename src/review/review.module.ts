import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { SessionModule } from 'src/session/session.module';

@Module({
  imports: [TypeOrmModule.forFeature([Review]), SessionModule],
  controllers: [ReviewController],
  providers: [ReviewService],
  exports: [TypeOrmModule, ReviewService],
})
export class ReviewModule {}
