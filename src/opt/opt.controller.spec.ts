import { Test, TestingModule } from '@nestjs/testing';
import { OptController } from './opt.controller';
import { OptService } from './opt.service';

describe('OptController', () => {
  let controller: OptController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OptController],
      providers: [OptService],
    }).compile();

    controller = module.get<OptController>(OptController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
