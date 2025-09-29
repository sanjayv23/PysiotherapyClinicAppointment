import { Module } from '@nestjs/common';
import { SlotService } from './slot.service';
import { SlotController } from './slot.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Slot } from './entities/slot.entity';
import { SessionModule } from 'src/session/session.module';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';

@Module({
  imports:[TypeOrmModule.forFeature([Slot]), SessionModule],
  controllers: [SlotController],
  providers: [SlotService, JwtAuthGuard, RolesGuard],
  exports: [SlotService],
})
export class SlotModule {}
