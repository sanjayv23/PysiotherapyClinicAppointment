import * as nodeCrypto from 'crypto';

// make Node's crypto available globally (for libs like @nestjs/typeorm)
//(globalThis as any).crypto = nodeCrypto;

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
