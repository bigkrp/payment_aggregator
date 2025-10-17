import {
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Payment } from './payment.entity';
import { Payout } from './payout.entity';

@Entity()
@Check(`"commissionRateC" >= 0 AND "commissionRateC" <= 1`)
export class Shop {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'decimal', default: 0 })
  commissionRateC: number;

  @OneToMany(() => Payment, payment => payment.shop)
  payments: Payment[];

  @OneToMany(() => Payout, payout => payout.shop)
  payouts: Payout;

  @Column({ type: 'datetime' })
  createdAt: Date;

  @Column({ type: 'datetime' })
  updatedAt: Date;
}
