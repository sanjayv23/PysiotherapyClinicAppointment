import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReminderService } from './reminder.service';

@Injectable()
export class ReminderScheduler {
  private readonly logger = new Logger(ReminderScheduler.name);

  constructor(private readonly reminderService: ReminderService) {}

  // Run daily at 9:00 AM IST to send day-before reminders (for tomorrow)
  @Cron('0 30 9 * * *', { timeZone: 'Asia/Kolkata' })
  async handleDayBefore() {
    const sent = await this.reminderService.runDayBeforeReminders();
    this.logger.log(`Day-before reminders sent: ${sent}`);
  }

  // Run every day at 8:00 AM IST
  @Cron('0 0 8 * * *', { timeZone: 'Asia/Kolkata' })
  async handleDayOf8am() {
    const sent = await this.reminderService.runDayOf8amReminders();
    this.logger.log(`Day-of 8AM reminders sent: ${sent}`);
  }

  // Run every 10 minutes to catch 1 hour before based on slot label
  @Cron(CronExpression.EVERY_10_MINUTES, { timeZone: 'Asia/Kolkata' })
  async handleHourBefore() {
    const sent = await this.reminderService.runHourBeforeReminders();
    this.logger.log(`Hour-before reminders sent: ${sent}`);
  }
}


