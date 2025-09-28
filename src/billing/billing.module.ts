import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Billing } from './entities/billing.entity';
import { BillingItem } from './entities/billing-item.entity';
import { PatientDetailsModule } from 'src/patient-details/patient-details.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Billing, BillingItem]),
    PatientDetailsModule, // 👈 Register repositories here
    ConfigModule,
  ],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule {}
