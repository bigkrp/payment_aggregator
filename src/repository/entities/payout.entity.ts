import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Payment } from './payment.entity';
import { Shop } from './shop.entity';

@Entity()
export class Payout {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', default: 0 })
  totalAmount: number;

  @OneToMany(() => Payment, payment => payment.payout)
  payments: Payment[];

  @ManyToOne(() => Shop, shop => shop.payouts)
  shop: Shop;

  @Column({ type: 'datetime' })
  createdAt: Date;

  @Column({ type: 'datetime', nullable: true })
  updatedAt?: Date;
}
