import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { Payment, Payout, Shop, Settings } from '@/repository';
import {
  calculateAggregatorEarnings,
  calculateSystemFee,
  PaymentStatus,
} from '@/shared';

const mockData = {
  settings: {
    commissionRateB: 0.05,
    fixedCommissionA: 100,
    blockRateD: 0.02,
  },
  shop: {
    name: 'Test Shop',
    commissionRateC: 0.03,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  payment: {
    validAmount: 1000,
    invalidAmount: 50,
    invalidShopId: 999,
  },
  setPaymentExpectedValues: {
    fixedFeeA: 100,
    percentFeeB: 0.05,
    aggregatorFeeC: 0.03,
    blockedPercentD: 0.02, // block rate
    aggregatorEarnings: 30,
    systemFee: 150,
    availableAmount: 0,
  },
  processExpectedValues: {
    fixedFeeA: 100,
    percentFeeB: 0.05,
    aggregatorFeeC: 0.03,
    blockedPercentD: 0.02, // block rate
    blockedPercentDValue: 20, // calculateBlockedPercent(1000, 0.02) = 20
    aggregatorEarnings: 30,
    systemFee: 150,
    availableAmount: 0,
  },
  completeExpectedValues: {
    fixedFeeA: 100,
    percentFeeB: 0.05,
    aggregatorFeeC: 0.03,
    blockedPercentD: 0.02, // block rate
    blockedPercentDValue: 20, // calculateBlockedPercent(1000, 0.02) = 20
    aggregatorEarnings: 30,
    systemFee: 150,
    processedAvailableAmount: 800, // amount - systemFee - aggregatorEarnings - blockedPercentDValue
    completedAvailableAmount: 820, // amount - systemFee - aggregatorEarnings (без D)
  },
};

describe('PaymentService', () => {
  let service: PaymentService;
  let module: TestingModule;
  let settingsId: number;
  let shopId: number;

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
      providers: [PaymentService],
    }).compile();

    service = module.get<PaymentService>(PaymentService);

    const settingsRepository = module.get('SettingsRepository');
    const shopRepository = module.get('ShopRepository');

    const settings = await settingsRepository.save(mockData.settings);
    settingsId = settings.id;

    const shop = await shopRepository.save(mockData.shop);
    shopId = shop.id;
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('setPayment', () => {
    it('should throw BadRequestException for invalid shop id', async () => {
      const dto = {
        shopId: mockData.payment.invalidShopId,
        amount: mockData.payment.validAmount,
      };

      await expect(service.setPayment(dto)).rejects.toThrow();
    });

    it('should throw BadRequestException when amount is less than fixedCommission', async () => {
      const dto = {
        shopId: shopId,
        amount: mockData.payment.invalidAmount,
      };

      await expect(service.setPayment(dto)).rejects.toThrow();
    });

    it('should create payment with correct parameters and calculated fields', async () => {
      const dto = {
        shopId: shopId,
        amount: mockData.payment.validAmount,
      };

      const result = await service.setPayment(dto);

      expect(result.status).toBe('success');
      expect(result?.data?.id).toBeDefined();

      const paymentRepository = module.get('PaymentRepository');
      const payment = await paymentRepository.findOneBy({
        id: result?.data?.id,
      });

      expect(payment.status).toBe(PaymentStatus.RECEIVED);
      expect(payment.amount).toBe(mockData.payment.validAmount);
      expect(payment.fixedFeeA).toBe(mockData.setPaymentExpectedValues.fixedFeeA);
      expect(payment.percentFeeB).toBe(mockData.setPaymentExpectedValues.percentFeeB);
      expect(payment.aggregatorFeeC).toBe(
        mockData.setPaymentExpectedValues.aggregatorFeeC,
      );
      expect(payment.blockedPercentD).toBe(
        mockData.setPaymentExpectedValues.blockedPercentD,
      );
      expect(payment.aggregatorEarnings).toBe(
        calculateAggregatorEarnings(
          mockData.payment.validAmount,
          mockData.shop.commissionRateC,
        ),
      );
      expect(payment.systemFee).toBe(
        calculateSystemFee(
          mockData.payment.validAmount,
          mockData.settings.fixedCommissionA,
          mockData.settings.commissionRateB,
        ),
      );
      expect(payment.availableAmount).toBe(
        mockData.setPaymentExpectedValues.availableAmount,
      );
    });
  });

  describe('process', () => {
    let payment1Id: number;
    let payment2Id: number;

    beforeEach(async () => {
      const paymentRepository = module.get('PaymentRepository');

      const payment1 = await paymentRepository.save({
        amount: mockData.payment.validAmount,
        status: 'RECEIVED',
        shop: { id: shopId },
        fixedFeeA: mockData.processExpectedValues.fixedFeeA,
        percentFeeB: mockData.processExpectedValues.percentFeeB,
        aggregatorFeeC: mockData.processExpectedValues.aggregatorFeeC,
        blockedPercentD: mockData.processExpectedValues.blockedPercentD,
        aggregatorEarnings: mockData.processExpectedValues.aggregatorEarnings,
        systemFee: mockData.processExpectedValues.systemFee,
        availableAmount: mockData.processExpectedValues.availableAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      payment1Id = payment1.id;

      const payment2 = await paymentRepository.save({
        amount: mockData.payment.validAmount,
        status: 'RECEIVED',
        shop: { id: shopId },
        fixedFeeA: mockData.processExpectedValues.fixedFeeA,
        percentFeeB: mockData.processExpectedValues.percentFeeB,
        aggregatorFeeC: mockData.processExpectedValues.aggregatorFeeC,
        blockedPercentD: mockData.processExpectedValues.blockedPercentD,
        aggregatorEarnings: mockData.processExpectedValues.aggregatorEarnings,
        systemFee: mockData.processExpectedValues.systemFee,
        availableAmount: mockData.processExpectedValues.availableAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      payment2Id = payment2.id;
    });

    it('should throw BadRequestException for non-existent payment ids', async () => {
      const dto = {
        ids: [999, 998],
      };

      await expect(service.process(dto)).rejects.toThrow();
    });

    it('should return success with partial processing message for mixed valid and invalid ids', async () => {
      const dto = {
        ids: [payment1Id, 999],
      };

      const result = await service.process(dto);

      expect(result.status).toBe('success');
      expect(result.message).toContain('partially processed');
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result?.data?.[0]).toBe(payment1Id);

      const paymentRepository = module.get('PaymentRepository');
      const processedPayment = await paymentRepository.findOneBy({
        id: payment1Id,
      });

      expect(processedPayment.availableAmount).toBeLessThan(
        mockData.payment.validAmount,
      );
      expect(processedPayment.availableAmount).toBe(
        mockData.payment.validAmount -
          mockData.processExpectedValues.systemFee -
          mockData.processExpectedValues.aggregatorEarnings -
          mockData.processExpectedValues.blockedPercentDValue,
      );
    });

    it('should return success with all processed ids for valid payment ids', async () => {
      const dto = {
        ids: [payment1Id, payment2Id],
      };

      const result = await service.process(dto);

      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data).toContain(payment1Id);
      expect(result.data).toContain(payment2Id);

      const paymentRepository = module.get('PaymentRepository');
      const processedPayment1 = await paymentRepository.findOneBy({
        id: payment1Id,
      });
      const processedPayment2 = await paymentRepository.findOneBy({
        id: payment2Id,
      });

      const expectedAvailableAmount =
        mockData.payment.validAmount -
        mockData.processExpectedValues.systemFee -
        mockData.processExpectedValues.aggregatorEarnings -
        mockData.processExpectedValues.blockedPercentDValue;

      expect(processedPayment1.availableAmount).toBeLessThan(
        mockData.payment.validAmount,
      );
      expect(processedPayment1.availableAmount).toBe(expectedAvailableAmount);

      expect(processedPayment2.availableAmount).toBeLessThan(
        mockData.payment.validAmount,
      );
      expect(processedPayment2.availableAmount).toBe(expectedAvailableAmount);
    });
  });

  describe('complete', () => {
    let payment1Id: number;
    let payment2Id: number;

    beforeEach(async () => {
      const paymentRepository = module.get('PaymentRepository');

      const payment1 = await paymentRepository.save({
        amount: mockData.payment.validAmount,
        status: 'PROCESSED',
        shop: { id: shopId },
        fixedFeeA: mockData.completeExpectedValues.fixedFeeA,
        percentFeeB: mockData.completeExpectedValues.percentFeeB,
        aggregatorFeeC: mockData.completeExpectedValues.aggregatorFeeC,
        blockedPercentD: mockData.completeExpectedValues.blockedPercentD,
        aggregatorEarnings: mockData.completeExpectedValues.aggregatorEarnings,
        systemFee: mockData.completeExpectedValues.systemFee,
        availableAmount: mockData.completeExpectedValues.processedAvailableAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      payment1Id = payment1.id;

      const payment2 = await paymentRepository.save({
        amount: mockData.payment.validAmount,
        status: 'PROCESSED',
        shop: { id: shopId },
        fixedFeeA: mockData.completeExpectedValues.fixedFeeA,
        percentFeeB: mockData.completeExpectedValues.percentFeeB,
        aggregatorFeeC: mockData.completeExpectedValues.aggregatorFeeC,
        blockedPercentD: mockData.completeExpectedValues.blockedPercentD,
        aggregatorEarnings: mockData.completeExpectedValues.aggregatorEarnings,
        systemFee: mockData.completeExpectedValues.systemFee,
        availableAmount: mockData.completeExpectedValues.processedAvailableAmount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      payment2Id = payment2.id;
    });

    it('should throw BadRequestException for non-existent payment ids', async () => {
      const dto = {
        ids: [999, 998],
      };

      await expect(service.complete(dto)).rejects.toThrow();
    });

    it('should return success with partial completion message for mixed valid and invalid ids', async () => {
      const dto = {
        ids: [payment1Id, 999],
      };

      const result = await service.complete(dto);

      expect(result.status).toBe('success');
      expect(result.message).toContain('partially completed');
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result?.data?.[0]).toBe(payment1Id);

      const paymentRepository = module.get('PaymentRepository');
      const completedPayment = await paymentRepository.findOneBy({
        id: payment1Id,
      });

      expect(completedPayment.status).toBe('COMPLETED');
      expect(completedPayment.availableAmount).toBe(
        mockData.completeExpectedValues.completedAvailableAmount,
      );
      expect(completedPayment.updatedAt).toBeDefined();
    });

    it('should return success with all completed ids for valid payment ids', async () => {
      const dto = {
        ids: [payment1Id, payment2Id],
      };

      const result = await service.complete(dto);

      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.data).toContain(payment1Id);
      expect(result.data).toContain(payment2Id);

      const paymentRepository = module.get('PaymentRepository');
      const completedPayment1 = await paymentRepository.findOneBy({
        id: payment1Id,
      });
      const completedPayment2 = await paymentRepository.findOneBy({
        id: payment2Id,
      });

      expect(completedPayment1.status).toBe('COMPLETED');
      expect(completedPayment1.availableAmount).toBe(
        mockData.completeExpectedValues.completedAvailableAmount,
      );
      expect(completedPayment1.updatedAt).toBeDefined();

      expect(completedPayment2.status).toBe('COMPLETED');
      expect(completedPayment2.availableAmount).toBe(
        mockData.completeExpectedValues.completedAvailableAmount,
      );
      expect(completedPayment2.updatedAt).toBeDefined();
    });
  });
});
