import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayoutService } from './payout.service';
import { Payment, Payout, Shop, Settings } from '@/repository';
import { PaymentStatus } from '@/shared';

const mockData = {
  settings: {
    commissionRateB: 0.1, // 10%
    fixedCommissionA: 50,
    blockRateD: 0.05, // 5%
  },
  shop: {
    name: 'Test Shop',
    commissionRateC: 0.08, // 8%
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  payments: [
    {
      amount: 1000,
      availableAmount: 770, // 1000 - 150 - 80 = 770
      systemFee: 150, // 50 + (1000 * 0.1) = 150
      aggregatorEarnings: 80, // 1000 * 0.08 = 80
      blockedPercentD: 0.05,
    },
    {
      amount: 2000,
      availableAmount: 1590, // 2000 - 250 - 160 = 1590
      systemFee: 250, // 50 + (2000 * 0.1) = 250
      aggregatorEarnings: 160, // 2000 * 0.08 = 160
      blockedPercentD: 0.05,
    },
    {
      amount: 500,
      availableAmount: 360, // 500 - 100 - 40 = 360
      systemFee: 100, // 50 + (500 * 0.1) = 100
      aggregatorEarnings: 40, // 500 * 0.08 = 40
      blockedPercentD: 0.05,
    },
  ],
  expectedPayout: {
    totalAmount: 2720, // 770 + 1590 + 360 = 2720
    paymentsCount: 3,
  },
};

describe('PayoutService', () => {
  let service: PayoutService;
  let module: TestingModule;
  let settingsId: number;
  let shopId: number;
  let paymentIds: number[];

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Payment, Payout, Shop, Settings],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Payment, Payout, Shop, Settings]),
      ],
      providers: [PayoutService],
    }).compile();

    service = module.get<PayoutService>(PayoutService);

    const settingsRepository = module.get('SettingsRepository');
    const shopRepository = module.get('ShopRepository');
    const paymentRepository = module.get('PaymentRepository');

    const settings = await settingsRepository.save(mockData.settings);
    settingsId = settings.id;

    const shop = await shopRepository.save(mockData.shop);
    shopId = shop.id;

    paymentIds = [];
    for (const paymentData of mockData.payments) {
      const payment = await paymentRepository.save({
        amount: paymentData.amount,
        status: PaymentStatus.COMPLETED,
        shop: { id: shopId },
        fixedFeeA: mockData.settings.fixedCommissionA,
        percentFeeB: mockData.settings.commissionRateB,
        aggregatorFeeC: mockData.shop.commissionRateC,
        blockedPercentD: paymentData.blockedPercentD,
        aggregatorEarnings: paymentData.aggregatorEarnings,
        systemFee: paymentData.systemFee,
        availableAmount: paymentData.availableAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      paymentIds.push(payment.id);
    }
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('pay', () => {
    it('should throw BadRequestException for invalid shop id', async () => {
      const dto = {
        shopId: 999,
      };

      await expect(service.pay(dto)).rejects.toThrow();
    });

    it('should create payout with valid shop id and return correct data', async () => {
      const dto = {
        shopId: shopId,
      };

      const result = await service.pay(dto);

      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
      expect(result?.data?.id).toBeDefined();
      expect(result?.data?.amount).toBe(mockData.expectedPayout.totalAmount);
      expect(result?.data?.payments).toBeDefined();
      expect(Array.isArray(result?.data?.payments)).toBe(true);
      expect(result?.data?.payments).toHaveLength(
        mockData.expectedPayout.paymentsCount,
      );

      for (let i = 0; i < (result?.data?.payments?.length ?? 0); i++) {
        const paymentInResponse = result?.data?.payments[i];
        const expectedPayment = mockData.payments[i];

        expect(paymentInResponse?.id).toBe(paymentIds[i]);
        expect(paymentInResponse?.availableAmount).toBe(
          expectedPayment.availableAmount,
        );
      }

      const paymentRepository = module.get('PaymentRepository');
      const payoutRepository = module.get('PayoutRepository');

      const payout = await payoutRepository.findOne({
        where: { id: result?.data?.id },
        relations: ['shop'],
      });
      expect(payout).toBeDefined();
      expect(payout?.totalAmount).toBe(mockData.expectedPayout.totalAmount);
      expect(payout?.shop?.id).toBe(shopId);

      for (let i = 0; i < paymentIds.length; i++) {
        const payment = await paymentRepository.findOne({
          where: { id: paymentIds[i] },
          relations: ['payout'],
        });

        expect(payment.status).toBe(PaymentStatus.PAID);
        expect(payment.availableAmount).toBe(0);
        expect(payment.payout.id).toBe(result?.data?.id);
        expect(payment.paidAt).toBeDefined();
        expect(payment.paidAt.getTime()).toBe(payout.createdAt.getTime());
      }
    });
  });
});
