import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopService } from './shop.service';
import { Payment, Payout, Shop } from '@/repository';

describe('ShopService', () => {
  let service: ShopService;
  let repository: Repository<Shop>;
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
      providers: [ShopService],
    }).compile();

    service = module.get<ShopService>(ShopService);
    repository = module.get<Repository<Shop>>('ShopRepository');
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addShop', () => {
    it('should create shop with valid parameters and return success with id', async () => {
      const dto = {
        name: 'Test Shop',
        commissionRate: 0.05,
      };

      const result = await service.addShop(dto);

      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
      expect(result?.data?.id).toBeDefined();
      expect(typeof result?.data?.id).toBe('number');
    });

    it('should throw BadRequestException when adding shop with same name', async () => {
      const dto1 = {
        name: 'Same Shop',
        commissionRate: 0.03,
      };

      const dto2 = {
        name: 'Same Shop',
        commissionRate: 0.07,
      };

      const result1 = await service.addShop(dto1);
      expect(result1.status).toBe('success');

      await expect(service.addShop(dto2)).rejects.toThrow('Shop already exist');
    });
  });
});
