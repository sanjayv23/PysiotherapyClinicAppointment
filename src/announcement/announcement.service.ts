import { Injectable, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Announcement } from './entities/announcement.entity';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import dayjs from 'dayjs';
import { LoggerService } from 'src/logging/logger.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AnnouncementService implements OnModuleInit {
  private cachedUpcoming: Announcement[] = [];
  private lookaheadDays: number;

  constructor(
    @InjectRepository(Announcement)
    private readonly announcementRepo: Repository<Announcement>,
    private readonly logger: LoggerService,
    private readonly config: ConfigService,
  ) {
    const configured = parseInt(this.config.get('ANNOUNCEMENT_LOOKAHEAD_DAYS', '7'), 10);
    this.lookaheadDays = Number.isFinite(configured) && configured > 0 ? configured : 7;
  }

  async onModuleInit() {
    await this.refreshCache();
    this.scheduleDailyRefresh();
  }

  private scheduleDailyRefresh() {
    const now = dayjs();
    // Schedule next run at 02:00 local time to avoid midnight load spikes
    let nextRun = now.hour(2).minute(0).second(0).millisecond(0);
    if (nextRun.isBefore(now)) {
      nextRun = nextRun.add(1, 'day');
    }
    const delay = nextRun.diff(now, 'millisecond');
    setTimeout(async () => {
      await this.refreshCache();
      // After first run, refresh every 24 hours
      setInterval(() => {
        void this.refreshCache();
      }, 24 * 60 * 60 * 1000);
    }, delay);
    this.logger.info('Announcement daily refresh scheduled', {
      nextRun: nextRun.toISOString(),
      delayMs: delay,
      lookaheadDays: this.lookaheadDays,
    });
  }

  private toDateOnly(dateStr: string): Date {
    // Interpret as date-only in local time
    const d = dayjs(dateStr, { utc: false });
    return d.startOf('day').toDate();
  }

  async create(dto: CreateAnnouncementDto) {
    const start = this.toDateOnly(dto.startDate);
    const end = this.toDateOnly(dto.endDate);
    if (dayjs(end).isBefore(dayjs(start))) {
      throw new BadRequestException('endDate must be on or after startDate');
    }
    const entity = this.announcementRepo.create({ text: dto.text, startDate: start, endDate: end });
    const saved = await this.announcementRepo.save(entity);
    this.logger.logBusinessEvent('Announcement created', 'Announcement', saved.id, {
      startDate: dto.startDate,
      endDate: dto.endDate,
    });
    await this.refreshCache();
    return saved;
  }

  async update(id: string, dto: UpdateAnnouncementDto) {
    const entity = await this.announcementRepo.findOne({ where: { id } });
    if (!entity) throw new BadRequestException('Announcement not found');
    if (dto.text !== undefined) entity.text = dto.text;
    if (dto.startDate !== undefined) entity.startDate = this.toDateOnly(dto.startDate);
    if (dto.endDate !== undefined) entity.endDate = this.toDateOnly(dto.endDate);
    if (dayjs(entity.endDate).isBefore(dayjs(entity.startDate))) {
      throw new BadRequestException('endDate must be on or after startDate');
    }
    const saved = await this.announcementRepo.save(entity);
    await this.refreshCache();
    return saved;
  }

  async remove(id: string) {
    await this.announcementRepo.delete(id);
    await this.refreshCache();
    return { message: `Announcement ${id} deleted` };
  }

  // Admin utilities
  async findAll() {
    return this.announcementRepo.find({ order: { startDate: 'DESC' } });
  }

  async findOne(id: string) {
    const entity = await this.announcementRepo.findOne({ where: { id } });
    if (!entity) throw new BadRequestException('Announcement not found');
    return entity;
  }

  async refreshCache() {
    const today = dayjs().startOf('day');
    const end = today.add(this.lookaheadDays, 'day').endOf('day');
    const items = await this.announcementRepo.find({
      where: {
        endDate: Between(today.toDate(), end.toDate()),
      },
      order: { startDate: 'ASC' },
    });
    this.cachedUpcoming = items;
    this.logger.info('Announcements cache refreshed', {
      count: items.length,
      lookaheadDays: this.lookaheadDays,
    });
    return items;
  }

  async getUpcomingCached() {
    if (!this.cachedUpcoming.length) {
      await this.refreshCache();
    }
    return this.cachedUpcoming;
  }

  async getActiveNow() {
    const now = dayjs().startOf('day').toDate();
    return this.announcementRepo.find({
      where: {
        startDate: Between(new Date(0), now),
        endDate: Between(now, new Date('9999-12-31')),
      },
      order: { startDate: 'ASC' },
    });
  }
}