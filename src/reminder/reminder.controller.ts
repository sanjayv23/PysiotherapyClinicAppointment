import { Controller, Get } from '@nestjs/common';
import { ReminderService } from './reminder.service';

@Controller('reminders')
export class ReminderController {
  constructor(private readonly reminderService: ReminderService) {}

  @Get('run/day-before')
  async runDayBefore() {
    const count = await this.reminderService.runDayBeforeReminders();
    return { sent: count };
  }

  @Get('run/day-of-8am')
  async runDayOf8am() {
    const count = await this.reminderService.runDayOf8amReminders();
    return { sent: count };
  }

  @Get('run/hour-before')
  async runHourBefore() {
    const count = await this.reminderService.runHourBeforeReminders();
    return { sent: count };
  }
}


