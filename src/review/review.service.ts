import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { LoggerService } from 'src/logging/logger.service';
import { Role } from 'src/user/enum/role.enum';

interface CurrentUserLike {
  id: string;
  role: Role | string;
}

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    private readonly logger: LoggerService,
  ) {}

  async createForUser(user: CurrentUserLike, dto: CreateReviewDto) {
    const existing = await this.reviewRepo.findOne({ where: { userId: user.id } });
    if (existing) {
      throw new ForbiddenException('You have already submitted a review');
    }
    const entity = this.reviewRepo.create({
      userId: user.id,
      rating: dto.rating,
      comment: dto.comment ?? null,
      approved: false,
    });
    const saved = await this.reviewRepo.save(entity);
    this.logger.logBusinessEvent?.('Review created (pending approval)', 'Review', saved.id, {
      userId: user.id,
      rating: saved.rating,
    });
    return saved;
  }

  async findMy(userId: string) {
    return this.reviewRepo.findOne({ where: { userId } });
  }

  async listPublic() {
    const items = await this.reviewRepo.find({ where: { approved: true }, order: { createdAt: 'DESC' } });
    this.logger.info('Fetched approved reviews', { category: 'business', count: items.length });
    return items;
  }

  async listPending() {
    return this.reviewRepo.find({ where: { approved: false }, order: { createdAt: 'ASC' } });
  }

  async approve(id: string) {
    const entity = await this.reviewRepo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Review not found');
    entity.approved = true;
    const saved = await this.reviewRepo.save(entity);
    this.logger.logBusinessEvent?.('Review approved', 'Review', id, { userId: entity.userId });
    return saved;
  }

  private assertOwnerOrAdmin(current: CurrentUserLike, review: Review) {
    const isOwner = review.userId === current.id;
    const isAdmin = current.role === 'admin' || current.role === 'superadmin' || current.role === Role.ADMIN || current.role === (Role as any).SUPERADMIN;
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Not allowed');
    }
  }

  async updateByOwnerOrAdmin(current: CurrentUserLike, id: string, dto: UpdateReviewDto) {
    const entity = await this.reviewRepo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Review not found');
    this.assertOwnerOrAdmin(current, entity);
    if (dto.rating !== undefined) entity.rating = dto.rating;
    if (dto.comment !== undefined) entity.comment = dto.comment;
    const updated = await this.reviewRepo.save(entity);
    this.logger.logBusinessEvent?.('Review updated', 'Review', id, { userId: entity.userId });
    return updated;
  }

  async removeByOwnerOrAdmin(current: CurrentUserLike, id: string) {
    const entity = await this.reviewRepo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Review not found');
    this.assertOwnerOrAdmin(current, entity);
    await this.reviewRepo.remove(entity);
    this.logger.logBusinessEvent?.('Review deleted', 'Review', id, { userId: entity.userId });
    return { message: `Review ${id} deleted` };
  }

  async summary() {
    // Average and count
    const qb = this.reviewRepo.createQueryBuilder('review');
    const raw = await qb
      .select('AVG(review.rating)', 'avg')
      .addSelect('COUNT(*)', 'count')
      .where('review.approved = :approved', { approved: true })
      .getRawOne<{ avg: string | null; count: string }>();

    const avgStr = raw?.avg ?? null;
    const countStr = raw?.count ?? '0';

    // Distribution by rating
    const distRows = await this.reviewRepo
      .createQueryBuilder('review')
      .select('review.rating', 'rating')
      .addSelect('COUNT(*)', 'count')
      .where('review.approved = :approved', { approved: true })
      .groupBy('review.rating')
      .orderBy('review.rating', 'ASC')
      .getRawMany<{ rating: string; count: string }>();

    const distribution = [1, 2, 3, 4, 5].map((r) => {
      const row = distRows.find((x) => Number(x.rating) === r);
      return { rating: r, count: row ? Number(row.count) : 0 };
    });

    return {
      averageRating: avgStr ? Number(parseFloat(avgStr).toFixed(2)) : 0,
      totalReviews: countStr ? Number(countStr) : 0,
      distribution,
    };
  }
}