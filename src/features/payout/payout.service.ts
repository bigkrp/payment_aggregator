import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payment, Payout, Settings, Shop } from '@/repository';
import { PayPayoutDto } from './dto';
import { PaymentStatus, CustomResponse } from '@/shared';

@Injectable()
export class PayoutService {
  constructor(
    @InjectRepository(Payout)
    private readonly payoutRepository: Repository<Payout>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Settings)
    private readonly settingsRepository: Repository<Settings>,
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
      const shop = await this.shopRepository.findOneBy({ id: body.shopId });

      if (!shop) {
        throw new BadRequestException('Shop does not exist');
      }

      const payments = await this.paymentRepository.findBy({
        shop: { id: body.shopId },
        status: PaymentStatus.COMPLETED,
      });

      if (payments.length === 0) {
        throw new BadRequestException(
          'No completed payments found for this shop',
        );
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
      throw new BadRequestException('Error processing payout');
    }
  }

  async balance(): Promise<CustomResponse<number>> {
    const systemBalance = (await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.systemFee)', 'balance')
      .where('payment.status IN (:...statuses)', {
        statuses: ['PAID', 'COMPLETED'],
      })
      .getRawOne()) as number;

    return {
      status: 'success',
      data: systemBalance,
    };
  }
}
