import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Payment, Settings, Shop } from '@/repository';
import {
  calculateAggregatorEarnings,
  calculateSystemFee,
  countAvailableAmount,
  CustomResponse,
  ERRORS,
  Logger,
  PaymentStatus,
} from '@/shared';
import { CompletePaymentDto, ProcessPaymentDto, SetPaymentDto } from './dto';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Settings)
    private readonly settingsRepository: Repository<Settings>,
  ) {}

  async setPayment({
    amount,
    shopId,
  }: SetPaymentDto): Promise<CustomResponse<{ id: number }>> {
    Logger.info('Setting payment', { amount, shopId });

    const shop = await this.shopRepository.findOneBy({ id: shopId });
    if (!shop) {
      Logger.error('Shop not found', { shopId });
      throw new BadRequestException(ERRORS.SHOP.NOT_FOUND);
    }
    const settings = await this.settingsRepository.findOneBy({});
    if (!settings) {
      Logger.error('Settings not found');
      throw new BadRequestException(ERRORS.SETTINGS.NOT_FOUND);
    }

    if (settings.fixedCommissionA > amount) {
      Logger.error('Amount is less than fixed commission', {
        amount,
        fixedCommission: settings.fixedCommissionA,
      });
      throw new BadRequestException(
        ERRORS.PAYMENT.AMOUNT_LESS_THAN_FIXED_COMMISSION,
      );
    }

    try {
      const payment = new Payment();
      const status = PaymentStatus.RECEIVED;
      payment.amount = amount;
      payment.shop = shop;
      payment.status = status;
      payment.fixedFeeA = settings.fixedCommissionA;
      payment.percentFeeB = settings.commissionRateB;
      payment.aggregatorFeeC = shop.commissionRateC;
      payment.blockedPercentD = settings.blockRateD;
      payment.aggregatorEarnings = calculateAggregatorEarnings(
        amount,
        shop.commissionRateC,
      );
      payment.systemFee = calculateSystemFee(
        amount,
        settings.fixedCommissionA,
        settings.commissionRateB,
      );
      payment.availableAmount = countAvailableAmount({
        amount,
        status,
        fixedCommissionA: settings.fixedCommissionA,
        commissionRateB: settings.commissionRateB,
        shopCommissionRateC: shop.commissionRateC,
        blockRateD: settings.blockRateD,
      });
      payment.createdAt = new Date();
      payment.updatedAt = new Date();
      const savedPayment = await this.paymentRepository.save(payment);

      Logger.info('Payment created successfully', {
        paymentId: savedPayment.id,
        amount,
        shopId,
      });

      return {
        status: 'success',
        data: { id: savedPayment.id },
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException(ERRORS.PAYMENT.ERROR_SETTING);
    }
  }

  async process(body: ProcessPaymentDto): Promise<CustomResponse<number[]>> {
    Logger.info('Processing payments', { paymentIds: body.ids });

    const payments = await this.paymentRepository.findBy({
      id: In(body.ids),
      status: PaymentStatus.RECEIVED,
    });

    if (payments.length === 0) {
      Logger.error('No payments found for processing', {
        paymentIds: body.ids,
      });
      throw new BadRequestException(ERRORS.PAYMENT.NOT_FOUND);
    }

    const result: number[] = [];
    for (const payment of payments) {
      try {
        const newStatus = PaymentStatus.PROCESSED;
        const availableAmount = countAvailableAmount({
          amount: payment.amount,
          status: newStatus,
          fixedCommissionA: payment.fixedFeeA,
          commissionRateB: payment.percentFeeB,
          shopCommissionRateC: payment.aggregatorFeeC,
          blockRateD: payment.blockedPercentD,
        });
        const savedPayment = await this.paymentRepository.save({
          ...payment,
          status: newStatus,
          availableAmount,
          updatedAt: new Date(),
        });
        result.push(savedPayment.id);
      } catch (error) {
        if (error instanceof Error) {
          Logger.error('Error processing payment', {
            paymentId: payment.id,
            error: error.message,
          });
        }
        Logger.error(ERRORS.PAYMENT.ERROR_PROCESSING_SINGLE, {
          paymentId: payment.id,
        });
      }
    }

    if (result.length > 0 && result.length === body.ids.length) {
      return {
        status: 'success',
        data: result,
        message: 'All payments processed successfully',
      };
    }

    if (result.length > 0) {
      return {
        status: 'success',
        data: result,
        message: 'partially processed',
      };
    }

    throw new BadRequestException(ERRORS.PAYMENT.ERROR_PROCESSING);
  }

  async complete(body: CompletePaymentDto): Promise<CustomResponse<number[]>> {
    const payments = await this.paymentRepository.findBy({
      id: In(body.ids),
      status: PaymentStatus.PROCESSED,
    });

    if (payments.length === 0) {
      throw new BadRequestException(ERRORS.PAYMENT.NOT_FOUND);
    }

    const result: number[] = [];
    for (const payment of payments) {
      try {
        const newStatus = PaymentStatus.COMPLETED;
        const availableAmount = countAvailableAmount({
          amount: payment.amount,
          status: newStatus,
          fixedCommissionA: payment.fixedFeeA,
          commissionRateB: payment.percentFeeB,
          shopCommissionRateC: payment.aggregatorFeeC,
          blockRateD: payment.blockedPercentD,
        });
        const savedPayment = await this.paymentRepository.save({
          ...payment,
          status: newStatus,
          availableAmount,
          updatedAt: new Date(),
        });
        result.push(savedPayment.id);
      } catch (error) {
        if (error instanceof Error) {
          Logger.error('Error processing payment', {
            paymentId: payment.id,
            error: error.message,
          });
        }
        Logger.error(ERRORS.PAYMENT.ERROR_PROCESSING_SINGLE, {
          paymentId: payment.id,
        });
      }
    }

    if (result.length > 0 && result.length === body.ids.length) {
      return {
        status: 'success',
        data: result,
        message: 'All payments processed successfully',
      };
    }

    if (result.length > 0) {
      return {
        status: 'success',
        data: result,
        message: 'partially completed',
      };
    }

    throw new BadRequestException(ERRORS.PAYMENT.ERROR_PROCESSING);
  }
}
