import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { AppointmentEntity } from 'src/patient-details/entities/appointment.entity';
import { ReminderEntity, ReminderType } from './entities/reminder.entity';
import { TwilioService } from 'src/notification/twilio.service';

function toIST(date: Date): Date {
  // Convert to Asia/Kolkata time by formatting and re-parsing to avoid TZ drift
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc: any, p) => ((acc[p.type] = p.value), acc), {} as any);
  const ts = `${iso.year}-${iso.month}-${iso.day}T${iso.hour}:${iso.minute}:${iso.second}+05:30`;
  return new Date(ts);
}

@Injectable()
export class ReminderService {
  private readonly logger = new Logger(ReminderService.name);

  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly apptRepo: Repository<AppointmentEntity>,
    @InjectRepository(ReminderEntity)
    private readonly reminderRepo: Repository<ReminderEntity>,
    private readonly twilioService: TwilioService,
  ) {}

  private buildReminderMessage(appt: AppointmentEntity): string {
    const patientName = appt?.user?.name ?? 'Patient';
    const whenDate = new Date(appt.appointmentDate);
    const slotLabel = appt?.slot?.slot ?? '';
    const d = toIST(whenDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `Reminder: Hi ${patientName}, you have an appointment on ${yyyy}-${mm}-${dd} at ${slotLabel}. Reply if you need to reschedule.`;
  }

  private async sendWhatsApp(appt: AppointmentEntity, to: string): Promise<void> {
    const message = this.buildReminderMessage(appt);
    await this.twilioService.sendNotification(to, message);
  }

  private async markSent(appt: AppointmentEntity, type: ReminderType): Promise<void> {
    let rec = await this.reminderRepo.findOne({ where: { appointment: { appointment_id: appt.appointment_id }, type } });
    if (!rec) {
      rec = this.reminderRepo.create({ appointment: appt, type, sent: true, sentAt: new Date() });
    } else {
      rec.sent = true;
      rec.sentAt = new Date();
    }
    await this.reminderRepo.save(rec);
  }

  private async alreadySent(appt: AppointmentEntity, type: ReminderType): Promise<boolean> {
    const rec = await this.reminderRepo.findOne({ where: { appointment: { appointment_id: appt.appointment_id }, type, sent: true } });
    return !!rec;
  }

  async runDayBeforeReminders(now = new Date()): Promise<number> {
    const istNow = toIST(now);
    const target = new Date(istNow);
    target.setDate(target.getDate() + 1);
    const yyyy = target.getFullYear();
    const mm = String(target.getMonth() + 1).padStart(2, '0');
    const dd = String(target.getDate()).padStart(2, '0');
    const targetDate = `${yyyy}-${mm}-${dd}`; // IST date-only string

    // Match by date-only on either appointmentDate or slot.date to avoid TZ issues
    const appts = await this.apptRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.slot', 'slot')
      .leftJoinAndSelect('a.user', 'user')
      .where('a.status = :status', { status: 'booked' })
      .andWhere('(CAST(a.appointmentDate AS DATE) = :d OR CAST(slot.date AS DATE) = :d)', { d: targetDate })
      .getMany();

    let sentCount = 0;
    for (const appt of appts) {
      if (!appt.user?.phoneNumber) continue;
      if (await this.alreadySent(appt, 'DAY_BEFORE')) continue;
      await this.sendWhatsApp(appt, appt.user.phoneNumber);
      await this.markSent(appt, 'DAY_BEFORE');
      sentCount++;
    }
    return sentCount;
  }

  async runDayOf8amReminders(now = new Date()): Promise<number> {
    const istNow = toIST(now);
    const yyyy = istNow.getFullYear();
    const mm = String(istNow.getMonth() + 1).padStart(2, '0');
    const dd = String(istNow.getDate()).padStart(2, '0');
    const today = `${yyyy}-${mm}-${dd}`;

    // Only act when current IST hour is 8
    if (istNow.getHours() !== 8) return 0;

    const appts = await this.apptRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.slot', 'slot')
      .leftJoinAndSelect('a.user', 'user')
      .where('a.status = :status', { status: 'booked' })
      .andWhere('(CAST(a.appointmentDate AS DATE) = :d OR CAST(slot.date AS DATE) = :d)', { d: today })
      .getMany();

    let sentCount = 0;
    for (const appt of appts) {
      if (!appt.user?.phoneNumber) continue;
      if (await this.alreadySent(appt, 'DAY_OF_8AM')) continue;
      await this.sendWhatsApp(appt, appt.user.phoneNumber);
      await this.markSent(appt, 'DAY_OF_8AM');
      sentCount++;
    }
    return sentCount;
  }

  async runHourBeforeReminders(now = new Date()): Promise<number> {
    const istNow = toIST(now);

    // Find appointments within next 60 minutes based on slot time label, if available
    const start = new Date(istNow);
    const end = new Date(istNow.getTime() + 60 * 60 * 1000);

    // Fetch today's appointments by date-only match (appointment or slot date)
    const yyyy = istNow.getFullYear();
    const mm = String(istNow.getMonth() + 1).padStart(2, '0');
    const dd = String(istNow.getDate()).padStart(2, '0');
    const today = `${yyyy}-${mm}-${dd}`;

    const appts = await this.apptRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.slot', 'slot')
      .leftJoinAndSelect('a.user', 'user')
      .where('a.status = :status', { status: 'booked' })
      .andWhere('(CAST(a.appointmentDate AS DATE) = :d OR CAST(slot.date AS DATE) = :d)', { d: today })
      .getMany();

    const parseSlotTime = (slotLabel?: string): Date | null => {
      if (!slotLabel) return null;
      // Expect formats like "9.00 AM" or "10:30 AM" etc.
      const cleaned = slotLabel.replace('.', ':').trim();
      const m = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
      if (!m) return null;
      const hour = parseInt(m[1], 10);
      const minute = m[2] ? parseInt(m[2], 10) : 0;
      const ampm = m[3].toUpperCase();
      let h24 = hour % 12 + (ampm === 'PM' ? 12 : 0);
      const d = new Date(istNow);
      d.setHours(h24, minute, 0, 0);
      return d;
    };

    let sentCount = 0;
    for (const appt of appts) {
      const slotTime = parseSlotTime(appt.slot?.slot);
      if (!slotTime) continue;
      if (slotTime >= start && slotTime <= end) {
        if (!appt.user?.phoneNumber) continue;
        if (await this.alreadySent(appt, 'HOUR_BEFORE')) continue;
        await this.sendWhatsApp(appt, appt.user.phoneNumber);
        await this.markSent(appt, 'HOUR_BEFORE');
        sentCount++;
      }
    }
    return sentCount;
  }
}


