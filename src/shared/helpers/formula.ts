import { PaymentStatus } from '../enums';
import { ERRORS } from '../errors';

export const calculateAggregatorEarnings = (
  amount: number,
  shopCommissionRateC: number,
): number => {
  if (!Number.isInteger(amount)) {
    throw new Error(ERRORS.VALIDATION.AMOUNT_MUST_BE_INTEGER);
  }
  if (shopCommissionRateC < 0 || shopCommissionRateC > 1) {
    throw new Error(ERRORS.VALIDATION.COMMISSION_RATE_RANGE);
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
    throw new Error(ERRORS.VALIDATION.AMOUNT_MUST_BE_INTEGER);
  }
  if (!Number.isInteger(fixedCommissionA)) {
    throw new Error(ERRORS.VALIDATION.FIXED_COMMISSION_MUST_BE_INTEGER);
  }
  if (commissionRateB < 0 || commissionRateB > 1) {
    throw new Error(ERRORS.VALIDATION.COMMISSION_RATE_RANGE);
  }
  if (fixedCommissionA > amount) {
    throw new Error(ERRORS.VALIDATION.FIXED_COMMISSION_LESS_THAN_AMOUNT);
  }
  return fixedCommissionA + Math.round(amount * commissionRateB);
};

export const calculateBlockedPercent = (
  amount: number,
  blockRateD: number,
): number => {
  if (!Number.isInteger(amount)) {
    throw new Error(ERRORS.VALIDATION.AMOUNT_MUST_BE_INTEGER);
  }
  if (blockRateD < 0 || blockRateD > 1) {
    throw new Error(ERRORS.VALIDATION.BLOCK_RATE_RANGE);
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
    throw new Error(ERRORS.VALIDATION.AMOUNT_MUST_BE_INTEGER);
  }
  if (!Number.isInteger(fixedCommissionA)) {
    throw new Error(ERRORS.VALIDATION.FIXED_COMMISSION_MUST_BE_INTEGER);
  }
  if (fixedCommissionA > amount) {
    throw new Error(ERRORS.VALIDATION.FIXED_COMMISSION_LESS_THAN_AMOUNT);
  }
  if (commissionRateB < 0 || commissionRateB > 1) {
    throw new Error(ERRORS.VALIDATION.COMMISSION_RATE_RANGE);
  }
  if (shopCommissionRateC < 0 || shopCommissionRateC > 1) {
    throw new Error(ERRORS.VALIDATION.COMMISSION_RATE_RANGE);
  }
  if (blockRateD < 0 || blockRateD > 1) {
    throw new Error(ERRORS.VALIDATION.BLOCK_RATE_RANGE);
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
      throw new Error(ERRORS.VALIDATION.AMOUNT_LESS_THAN_SYSTEM_FEE);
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
      throw new Error(ERRORS.VALIDATION.AMOUNT_LESS_THAN_SYSTEM_FEE);
    }
    return result;
  } else if (status === PaymentStatus.PAID) {
    return 0;
  }

  throw new Error(ERRORS.VALIDATION.INVALID_STATUS);
};
