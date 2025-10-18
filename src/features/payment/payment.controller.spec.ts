import { Test, TestingModule } from '@nestjs/testing';
import { validate } from 'class-validator';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { SetPaymentDto, ProcessPaymentDto, CompletePaymentDto } from './dto';

describe('PaymentController', () => {
  let controller: PaymentController;
  let service: PaymentService;

  const mockService = {
    test: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        {
          provide: PaymentService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<PaymentController>(PaymentController);
    service = module.get<PaymentService>(PaymentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('DTO validation', () => {
    describe('SetPaymentDto', () => {
      it('should pass validation with valid parameters', async () => {
        const dto = new SetPaymentDto();
        dto.shopId = 1;
        dto.amount = 1000;

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(0);
      });

      it('should fail when shopId is missing', async () => {
        const dto = new SetPaymentDto();
        dto.amount = 1000;

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(1);
        expect(validationErrors[0].property).toBe('shopId');
        expect(validationErrors[0].constraints).toHaveProperty('isNumber');
      });

      it('should fail when amount is missing', async () => {
        const dto = new SetPaymentDto();
        dto.shopId = 1;

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(1);
        expect(validationErrors[0].property).toBe('amount');
        expect(validationErrors[0].constraints).toHaveProperty('isNumber');
      });
    });

    describe('ProcessPaymentDto', () => {
      it('should pass validation with valid array of ids', async () => {
        const dto = new ProcessPaymentDto();
        dto.ids = [1, 2, 3];

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(0);
      });

      it('should fail when ids is missing', async () => {
        const dto = new ProcessPaymentDto();

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(1);
        expect(validationErrors[0].property).toBe('ids');
        expect(validationErrors[0].constraints).toHaveProperty('isArray');
      });
    });

    describe('CompletePaymentDto', () => {
      it('should pass validation with valid array of ids', async () => {
        const dto = new CompletePaymentDto();
        dto.ids = [1, 2];

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(0);
      });

      it('should fail when ids is missing', async () => {
        const dto = new CompletePaymentDto();

        const validationErrors = await validate(dto);
        expect(validationErrors).toHaveLength(1);
        expect(validationErrors[0].property).toBe('ids');
        expect(validationErrors[0].constraints).toHaveProperty('isArray');
      });
    });
  });
});
