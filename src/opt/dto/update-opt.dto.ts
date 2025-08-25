import { PartialType } from '@nestjs/mapped-types';
import { CreateOptDto } from './create-opt.dto';

export class UpdateOptDto extends PartialType(CreateOptDto) {}
