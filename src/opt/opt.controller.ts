import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OptService } from './opt.service';
import { CreateOptDto } from './dto/create-opt.dto';
import { UpdateOptDto } from './dto/update-opt.dto';

@Controller('opt')
export class OptController {
  constructor(private readonly optService: OptService) {}

  @Post()
  create(@Body() createOptDto: CreateOptDto) {
    return this.optService.create(createOptDto);
  }

  @Get()
  findAll() {
    return this.optService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.optService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOptDto: UpdateOptDto) {
    return this.optService.update(+id, updateOptDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.optService.remove(+id);
  }
}
