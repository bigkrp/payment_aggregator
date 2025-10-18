import { Test, TestingModule } from '@nestjs/testing';
import { validate } from 'class-validator';
import { PayoutController } from './payout.controller';
import { PayoutService } from './payout.service';
import { PayPayoutDto } from './dto';

describe('PayoutController', () => {
  let controller: PayoutController;
  let service: PayoutService;

  const mockService = {
    test: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PayoutController],
      providers: [
        {
          provide: PayoutService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<PayoutController>(PayoutController);
    service = module.get<PayoutService>(PayoutService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('DTO validation', () => {
    describe('PayPayoutDto', () => {
      it('should pass validation with valid shopId', async () => {
        const dto = new PayPayoutDto();
        dto.shopId = 1;

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(0);
      });

      it('should fail when shopId is missing', async () => {
        const dto = new PayPayoutDto();

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(1);
        expect(validationErrors[0].property).toBe('shopId');
        expect(validationErrors[0].constraints).toHaveProperty('isNumber');
      });
    });
  });
});
