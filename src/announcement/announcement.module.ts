import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Announcement } from './entities/announcement.entity';
import { AnnouncementService } from './announcement.service';
import { AnnouncementController } from './announcement.controller';
import { SessionModule } from 'src/session/session.module';

@Module({
  imports: [TypeOrmModule.forFeature([Announcement]), SessionModule],
  controllers: [AnnouncementController],
  providers: [AnnouncementService],
  exports: [TypeOrmModule, AnnouncementService],
})
export class AnnouncementModule {}