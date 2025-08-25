import { Module } from '@nestjs/common';
import { OptService } from './opt.service';
import { OptController } from './opt.controller';

@Module({
	controllers: [OptController],
	providers: [OptService],
})
export class OptModule {}
