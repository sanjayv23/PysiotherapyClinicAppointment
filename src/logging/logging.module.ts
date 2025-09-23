import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from './logger.service';

@Global()
@Module({
	providers: [LoggerService],
	exports: [LoggerService],
})
export class LoggingModule {}