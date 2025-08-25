import { Test, TestingModule } from '@nestjs/testing';
import { OptService } from './opt.service';

describe('OptService', () => {
	let service: OptService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [OptService],
		}).compile();

		service = module.get<OptService>(OptService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
