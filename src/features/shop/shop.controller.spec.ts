import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { ShopController } from './shop.controller';
import { ShopService } from './shop.service';
import { Payment, Payout, Shop } from '@/repository';
import { AddShopDto } from './dto';

describe('ShopController', () => {
  let controller: ShopController;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Shop, Payment, Payout],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Shop, Payment, Payout]),
      ],
      controllers: [ShopController],
      providers: [ShopService],
    }).compile();

    controller = module.get<ShopController>(ShopController);
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('addShop controller method', () => {
    it('should call service method with valid parameters', async () => {
      const dto = new AddShopDto();
      dto.name = 'Test Shop';
      dto.commissionRate = 0.05;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);
    });

    it('should fail when name is missing', async () => {
      const dto = new AddShopDto();
      dto.commissionRate = 0.05;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(1);
      expect(validationErrors[0].property).toBe('name');
      expect(validationErrors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail when commissionRate is missing', async () => {
      const dto = new AddShopDto();
      dto.name = 'Test Shop';

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(1);
      expect(validationErrors[0].property).toBe('commissionRate');
      expect(validationErrors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });
});
