import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ReminderEntity } from './entities/reminder.entity';
import { ReminderService } from './reminder.service';
import { ReminderScheduler } from './reminder.scheduler';
import { ReminderController } from './reminder.controller';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReminderEntity, AppointmentEntity]),
    ScheduleModule.forRoot(),
    NotificationModule,
  ],
  controllers: [ReminderController],
  providers: [ReminderService, ReminderScheduler],
  exports: [ReminderService],
})
export class ReminderModule {}


