import { Test, TestingModule } from '@nestjs/testing';
import { WhatsappApiController } from './whatsapp-api.controller';
import { SlotService } from '../slot/slot.service';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';

describe('WhatsappApiController', () => {
  let controller: WhatsappApiController;
  let slotService: Partial<SlotService>;
  let userService: Partial<UserService>;
  let configService: Partial<ConfigService>;

  beforeEach(async () => {
    slotService = {
      findOne: jest.fn().mockResolvedValue({ id: 1, isBooked: false }),
      update: jest.fn().mockResolvedValue({}),
    };
    userService = {
      findOne: jest.fn().mockResolvedValue({ id: 'user1' }),
    };
    configService = {
      get: jest.fn().mockReturnValue('dummy'),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WhatsappApiController],
      providers: [
        { provide: SlotService, useValue: slotService },
        { provide: UserService, useValue: userService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();
    controller = module.get<WhatsappApiController>(WhatsappApiController);
  });

  it('should book appointment with valid data', async () => {
    const body = { userId: 'user1', slotId: 1 };
    const req = { body };
    const result = await controller.bookAppointment(body, 'signature', req);
    expect(result).toEqual({ message: 'Appointment booked successfully', slotId: 1, userId: 'user1' });
  });
});
