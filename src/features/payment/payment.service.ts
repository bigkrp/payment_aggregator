import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Payment, Settings, Shop } from '@/repository';
import {
  calculateAggregatorEarnings,
  calculateSystemFee,
  countAvailableAmount,
  CustomResponse,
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
    const shop = await this.shopRepository.findOneBy({ id: shopId });
    if (!shop) {
      throw new BadRequestException('Shop not found');
    }
    const settings = await this.settingsRepository.findOneBy({});
    if (!settings) {
      throw new BadRequestException('Settings not found');
    }

    if (settings.fixedCommissionA > amount) {
      throw new BadRequestException('Amount is less than fixed commission');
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

      return {
        status: 'success',
        data: { id: savedPayment.id },
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Error setting payment');
    }
  }

  async process(body: ProcessPaymentDto): Promise<CustomResponse<number[]>> {
    const payments = await this.paymentRepository.findBy({
      id: In(body.ids),
      status: PaymentStatus.RECEIVED,
    });

    if (payments.length === 0) {
      throw new BadRequestException('No payments found');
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
          console.log(error.message);
        }
        console.log('Error processing payment');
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

    throw new BadRequestException('Error processing payments');
  }

  async complete(body: CompletePaymentDto): Promise<CustomResponse<number[]>> {
    const payments = await this.paymentRepository.findBy({
      id: In(body.ids),
      status: PaymentStatus.PROCESSED,
    });

    if (payments.length === 0) {
      throw new BadRequestException('No payments found');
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
          console.log(error.message);
        }
        console.log('Error processing payment');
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

    throw new BadRequestException('Error processing payments');
  }
}
