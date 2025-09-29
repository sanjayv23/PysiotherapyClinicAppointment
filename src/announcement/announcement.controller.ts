import { Body, Controller, Get, Post, UseGuards, Patch, Param, Delete } from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  // Admin-only create
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  create(@Body() dto: CreateAnnouncementDto) {
    return this.announcementService.create(dto);
  }

  // Admin-only list all
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  listAll() {
    return this.announcementService.findAll();
  }

  // Admin-only get by id
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  getById(@Param('id') id: string) {
    return this.announcementService.findOne(id);
  }

  // Admin-only update
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  update(@Param('id') id: string, @Body() dto: CreateAnnouncementDto) {
    // Accept same shape as create; UpdateAnnouncementDto also works
    return this.announcementService.update(id, dto as any);
  }

  // Admin-only delete
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  remove(@Param('id') id: string) {
    return this.announcementService.remove(id);
  }

  // Public: upcoming list (cached by daily scheduler)
  @Get('upcoming')
  upcoming() {
    return this.announcementService.getUpcomingCached();
  }

  // Public: active today
  @Get('active')
  active() {
    return this.announcementService.getActiveNow();
  }
}