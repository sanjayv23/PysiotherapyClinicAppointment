import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
	@Get()
	hello() {
		return 'stage server is running';
	}
	@Get('health')
	health() {
		return { status: 'ok' };
	}
}
