import { Controller, Post, Get, Param, Body, Patch } from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreateBillingDto } from './dto/create-billing.dto';
import { ConfigService } from '@nestjs/config';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService, private readonly configService: ConfigService) {}

  @Post()
  create(@Body() dto: CreateBillingDto) {
    return this.billingService.create(dto);
  }

  @Get()
  findAll() {
    return this.billingService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.billingService.findOne(id);
  }

  @Patch(':id/paid')
  markAsPaid(@Param('id') id: string) {
    return this.billingService.markAsPaid(id);
  }
}
