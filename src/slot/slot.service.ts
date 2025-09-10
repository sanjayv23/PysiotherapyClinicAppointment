import { Injectable } from '@nestjs/common';
import { CreateSlotDto } from './dto/create-slot.dto';
import { UpdateSlotDto } from './dto/update-slot.dto';
import { EntityManager, Repository } from 'typeorm';
import { Slot } from './entities/slot.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SlotService {
  constructor(
    @InjectRepository(Slot)
    private readonly slotsRepository: Repository<Slot>,
    private readonly entityManger:EntityManager
  ){}
  
  async create(createSlotDto: CreateSlotDto) {
    const slot=new Slot(createSlotDto);
    await this.entityManger.save(slot);
  }

  findAll() {
    return this.slotsRepository.find();
  }

  findOne(id: number) {
    return this.slotsRepository.findOneBy({id});
  }

  update(id: number, updateSlotDto: UpdateSlotDto) {
    return this.slotsRepository.update(id,updateSlotDto);
  }

  remove(id: number) {
    return this.slotsRepository.delete(id);
  }
}
