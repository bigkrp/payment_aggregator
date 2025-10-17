import {
  Check,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentStatus } from '@/shared';
import { Payout } from './payout.entity';
import { Shop } from './shop.entity';

@Entity()
@Check(`"amount" >= 0`)
@Check(`"fixedFeeA" >= 0 AND "fixedFeeA" = ROUND("fixedFeeA", 0)`)
@Check(`"percentFeeB" >= 0 AND percentFeeB <= 1`)
@Check(`"blockedPercentD" >= 0 AND blockedPercentD <= 1`)
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', default: 0 })
  amount: number;

  // (amount - A - B - C)
  @Column({ type: 'integer', nullable: true })
  paidAmount?: number;

  @Column({ type: 'integer', default: 0 })
  fixedFeeA: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0 })
  percentFeeB: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0 })
  aggregatorFeeC: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0 })
  blockedPercentD: number;

  @Column({ type: 'integer', default: 0 })
  aggregatorEarnings: number;

  // (A + B%)
  @Column({ type: 'integer', default: 0 })
  systemFee: number;

  // 0 status RECEIVED
  // amount - (A + B + C + D) status PROCESSED
  // amount - (A + B + C) status COMPLETED
  // 0 status PAID
  @Column({ type: 'integer', default: 0 })
  availableAmount: number;

  @Column({ type: 'text' })
  status: PaymentStatus;

  @Column({ type: 'datetime', nullable: true })
  paidAt?: Date;

  @ManyToOne(() => Payout, payout => payout.payments, { nullable: true })
  payout?: Payout;

  @ManyToOne(() => Shop, shop => shop.payments)
  shop: Shop;

  @Column({ type: 'datetime' })
  createdAt: Date;

  @Column({ type: 'datetime' })
  updatedAt: Date;
}
