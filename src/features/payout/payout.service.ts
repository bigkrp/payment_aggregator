import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payment, Payout, Shop } from '@/repository';
import { PayPayoutDto } from './dto';
import { PaymentStatus, CustomResponse, ERRORS, Logger } from '@/shared';

@Injectable()
export class PayoutService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly dataSource: DataSource,
  ) {}

  async pay(body: PayPayoutDto): Promise<
    CustomResponse<{
      id: number;
      amount: number;
      payments: Array<{ id: number; availableAmount: number }>;
    }>
  > {
    try {
      Logger.info('Processing payout', { shopId: body.shopId });

      const shop = await this.shopRepository.findOneBy({ id: body.shopId });

      if (!shop) {
        Logger.error('Shop does not exist', { shopId: body.shopId });
        throw new BadRequestException(ERRORS.SHOP.DOES_NOT_EXIST);
      }

      const payments = await this.paymentRepository.findBy({
        shop: { id: body.shopId },
        status: PaymentStatus.COMPLETED,
      });

      if (payments.length === 0) {
        Logger.error('No completed payments found for shop', {
          shopId: body.shopId,
        });
        throw new BadRequestException(ERRORS.PAYOUT.NO_COMPLETED_PAYMENTS);
      }

      return await this.dataSource.transaction(async manager => {
        const payoutRepository = manager.getRepository(Payout);
        const paymentRepository = manager.getRepository(Payment);

        const payout = payoutRepository.create({
          shop: { id: shop.id },
          totalAmount: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const savedPayout = await payoutRepository.save(payout);

        let totalAmount = 0;
        const updatedPayments: { id: number; availableAmount: number }[] = [];

        for (const payment of payments) {
          totalAmount += payment.availableAmount;

          await paymentRepository.update(payment.id, {
            status: PaymentStatus.PAID,
            availableAmount: 0,
            paidAt: savedPayout.createdAt,
            payout: { id: savedPayout.id },
          });

          updatedPayments.push({
            id: payment.id,
            availableAmount: payment.availableAmount,
          });
        }

        await payoutRepository.update(savedPayout.id, {
          totalAmount: totalAmount,
        });

        Logger.info('Payout processed successfully', {
          payoutId: savedPayout.id,
          totalAmount,
          paymentsCount: updatedPayments.length,
          shopId: body.shopId,
        });

        return {
          status: 'success',
          data: {
            id: savedPayout.id,
            amount: totalAmount,
            payments: updatedPayments,
          },
        };
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      Logger.error('Error processing payout', {
        shopId: body.shopId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw new BadRequestException(ERRORS.PAYOUT.ERROR_PROCESSING);
    }
  }

  async balance(): Promise<CustomResponse<number>> {
    const result = (await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.systemFee)', 'balance')
      .where('payment.status IN (:...statuses)', {
        statuses: ['PAID', 'COMPLETED'],
      })
      .getRawOne()) as { balance: number | null } | null;

    const systemBalance = result?.balance || 0;

    return {
      status: 'success',
      data: systemBalance,
    };
  }
}
