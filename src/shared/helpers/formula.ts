import { PaymentStatus } from '../enums';
import { tsTsxJsJsxRegex } from 'ts-loader/dist/constants';

export const calculateAggregatorEarnings = (
  amount: number,
  shopCommissionRateC: number,
): number => {
  if (!Number.isInteger(amount)) {
    throw new Error('Amount must be an integer');
  }
  if (shopCommissionRateC < 0 || shopCommissionRateC > 1) {
    throw new Error('Commission rate must be between 0 and 1');
  }
  if (shopCommissionRateC === 0) {
    return 0;
  }
  return Math.round(amount * shopCommissionRateC);
};

export const calculateSystemFee = (
  amount: number,
  fixedCommissionA: number,
  commissionRateB: number,
): number => {
  if (!Number.isInteger(amount)) {
    throw new Error('Amount must be an integer');
  }
  if (!Number.isInteger(fixedCommissionA)) {
    throw new Error('Fixed Commission A must be an integer');
  }
  if (commissionRateB < 0 || commissionRateB > 1) {
    throw new Error('Commission rate must be between 0 and 1');
  }
  if (fixedCommissionA > amount) {
    throw new Error('Fixed Commission A must be less than amount');
  }
  return fixedCommissionA + Math.round(amount * commissionRateB);
};

export const calculateBlockedPercent = (
  amount: number,
  blockRateD: number,
): number => {
  if (!Number.isInteger(amount)) {
    throw new Error('Amount must be an integer');
  }
  if (blockRateD < 0 || blockRateD > 1) {
    throw new Error('Block rate must be between 0 and 1');
  }
  if (blockRateD === 0) {
    return 0;
  }
  return Math.round(amount * blockRateD);
};

interface ICountAvailableAmountArguments {
  amount: number;
  status: PaymentStatus;
  fixedCommissionA: number;
  commissionRateB: number;
  shopCommissionRateC: number;
  blockRateD: number;
}

export const countAvailableAmount = ({
  amount,
  status,
  fixedCommissionA,
  commissionRateB,
  shopCommissionRateC,
  blockRateD,
}: ICountAvailableAmountArguments): number => {
  if (!Number.isInteger(amount)) {
    throw new Error('Amount must be an integer');
  }
  if (!Number.isInteger(fixedCommissionA)) {
    throw new Error('Fixed Commission A must be an integer');
  }
  if (fixedCommissionA > amount) {
    throw new Error('Fixed Commission A must be less than amount');
  }
  if (commissionRateB < 0 || commissionRateB > 1) {
    throw new Error('Commission rate must be between 0 and 1');
  }
  if (shopCommissionRateC < 0 || shopCommissionRateC > 1) {
    throw new Error('Commission rate must be between 0 and 1');
  }
  if (blockRateD < 0 || blockRateD > 1) {
    throw new Error('Block rate must be between 0 and 1');
  }

  if (status === PaymentStatus.RECEIVED) {
    return 0;
  } else if (status === PaymentStatus.PROCESSED) {
    const systemFee = calculateSystemFee(
      amount,
      fixedCommissionA,
      commissionRateB,
    );
    const aggregatorEarnings = calculateAggregatorEarnings(
      amount,
      shopCommissionRateC,
    );
    const blockedPercentD = calculateBlockedPercent(amount, blockRateD);
    const result = amount - systemFee - aggregatorEarnings - blockedPercentD;

    if (result < 0) {
      throw new Error('Amount is less than system fee');
    }
    return result;
  } else if (status === PaymentStatus.COMPLETED) {
    const systemFee = calculateSystemFee(
      amount,
      fixedCommissionA,
      commissionRateB,
    );
    const aggregatorEarnings = calculateAggregatorEarnings(
      amount,
      shopCommissionRateC,
    );
    const result = amount - systemFee - aggregatorEarnings;

    if (result < 0) {
      throw new Error('Amount is less than system fee');
    }
    return result;
  } else if (status === PaymentStatus.PAID) {
    return 0;
  }

  throw new Error('Invalid status');
};
