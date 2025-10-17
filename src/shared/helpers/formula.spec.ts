import {
  calculateAggregatorEarnings,
  calculateSystemFee,
  calculateBlockedPercent,
  countAvailableAmount,
} from './formula';
import { PaymentStatus } from '../enums';

describe('Formula', () => {
  describe('calculateAggregatorEarnings', () => {
    it('should return zero if commissionRate is zero', () => {
      const value = calculateAggregatorEarnings(9999, 0);
      expect(value).toBe(0);
    });
    it('should return 10000 if commissionRate is 1', () => {
      const value = calculateAggregatorEarnings(10000, 1);
      expect(value).toBe(10000);
    });
    it('should throw error if commissionRate is greater than 1', () => {
      expect(() => calculateAggregatorEarnings(10000, 2)).toThrow();
    });
    it('should throw error if commissionRate is less than 0', () => {
      expect(() => calculateAggregatorEarnings(10000, -10)).toThrow();
    });
    it('should throw error if amount is decimal, only pennies allowed', () => {
      expect(() => calculateAggregatorEarnings(10000.66, -10)).toThrow();
    });
    it('should returns 150 for amount 1000 and shopCommissionRateC 0.15', () => {
      const value = calculateAggregatorEarnings(1000, 0.15);
      expect(value).toBe(150);
    });
  });
  describe('calculateSystemFee', () => {
    it('should return 100 if commissionRate is zero and fixedCommissionA is 100', () => {
      const value = calculateSystemFee(1000, 100, 0);
      expect(value).toBe(100);
    });
    it('should return 10100 if commissionRateB is 1', () => {
      const value = calculateSystemFee(10000, 100, 1);
      expect(value).toBe(10100);
    });
    it('should throw error if commissionRate is greater than 1', () => {
      expect(() => calculateSystemFee(10000, 100, 2)).toThrow();
    });
    it('should throw error if commissionRate is less than 0', () => {
      expect(() => calculateSystemFee(10000, 100, -10)).toThrow();
    });
    it('should throw error if amount is decimal, only pennies allowed', () => {
      expect(() => calculateSystemFee(10000.66, 100, 0.5)).toThrow();
    });
    it('should throw error if fixed commision is decimal, only pennies allowed', () => {
      expect(() => calculateSystemFee(10000, 100.66, 0.5)).toThrow();
    });
    it('should returns 250 for amount 1000 and fixedCommissionA is 100 and commissionRateB is 0.15', () => {
      const value = calculateSystemFee(1000, 100, 0.15);
      expect(value).toBe(250);
    });
  });

  describe('calculateBlockedPercent', () => {
    it('should return zero if blockRateD is zero', () => {
      const value = calculateBlockedPercent(10000, 0);
      expect(value).toBe(0);
    });
    it('should return 10000 if blockRateD is 1', () => {
      const value = calculateBlockedPercent(10000, 1);
      expect(value).toBe(10000);
    });
    it('should throw error if blockRateD is greater than 1', () => {
      expect(() => calculateBlockedPercent(10000, 2)).toThrow();
    });
    it('should throw error if blockRateD is less than 0', () => {
      expect(() => calculateBlockedPercent(10000, -0.1)).toThrow();
    });
    it('should throw error if amount is decimal, only pennies allowed', () => {
      expect(() => calculateBlockedPercent(10000.66, 0.5)).toThrow();
    });
    it('should returns 200 for amount 1000 and blockRateD is 0.2', () => {
      const value = calculateBlockedPercent(1000, 0.2);
      expect(value).toBe(200);
    });
  });

  describe('countAvailableAmount', () => {
    const mockArgs = {
      amount: 1000,
      fixedCommissionA: 100,
      commissionRateB: 0.05,
      shopCommissionRateC: 0.03,
      blockRateD: 0.02,
    };

    it('should return 0 for RECEIVED status', () => {
      const value = countAvailableAmount({
        ...mockArgs,
        status: PaymentStatus.RECEIVED,
      });
      expect(value).toBe(0);
    });

    it('should return 0 for PAID status', () => {
      const value = countAvailableAmount({
        ...mockArgs,
        status: PaymentStatus.PAID,
      });
      expect(value).toBe(0);
    });

    it('should calculate correct amount for PROCESSED status', () => {
      const value = countAvailableAmount({
        ...mockArgs,
        status: PaymentStatus.PROCESSED,
      });
      // amount - systemFee - aggregatorEarnings - blockedPercentD
      // 1000 - 150 - 30 - 20 = 800
      expect(value).toBe(800);
    });

    it('should calculate correct amount for COMPLETED status', () => {
      const value = countAvailableAmount({
        ...mockArgs,
        status: PaymentStatus.COMPLETED,
      });
      // amount - systemFee - aggregatorEarnings
      // 1000 - 150 - 30 = 820
      expect(value).toBe(820);
    });

    it('should throw error for invalid status', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Invalid status');
    });

    it('should throw error if amount is decimal', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          amount: 1000.66,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Amount must be an integer');
    });

    it('should throw error if fixedCommissionA is decimal', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          fixedCommissionA: 100.66,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Fixed Commission A must be an integer');
    });

    it('should throw error if fixedCommissionA is greater than amount', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          fixedCommissionA: 1500,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Fixed Commission A must be less than amount');
    });

    it('should throw error if commissionRateB is greater than 1', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          commissionRateB: 2,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Commission rate must be between 0 and 1');
    });

    it('should throw error if shopCommissionRateC is less than 0', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          shopCommissionRateC: -0.1,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Commission rate must be between 0 and 1');
    });

    it('should throw error if blockRateD is greater than 1', () => {
      expect(() =>
        countAvailableAmount({
          ...mockArgs,
          blockRateD: 2,
          status: 'INVALID' as PaymentStatus,
        }),
      ).toThrow('Block rate must be between 0 and 1');
    });

    it('should throw error if result is negative for PROCESSED status', () => {
      expect(() =>
        countAvailableAmount({
          amount: 100,
          fixedCommissionA: 50,
          commissionRateB: 0.5,
          shopCommissionRateC: 0.3,
          blockRateD: 0.2,
          status: PaymentStatus.PROCESSED,
        }),
      ).toThrow('Amount is less than system fee');
    });

    it('should throw error if result is negative for COMPLETED status', () => {
      expect(() =>
        countAvailableAmount({
          amount: 100,
          fixedCommissionA: 50,
          commissionRateB: 0.5,
          shopCommissionRateC: 0.3,
          blockRateD: 0.02,
          status: PaymentStatus.COMPLETED,
        }),
      ).toThrow('Amount is less than system fee');
    });
  });
});
