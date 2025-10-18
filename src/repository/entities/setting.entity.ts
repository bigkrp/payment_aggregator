import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('settings')
@Check(`"commissionRateB" >= 0 AND commissionRateB <= 1`)
@Check(
  `"fixedCommissionA" >= 0 AND "fixedCommissionA" = ROUND("fixedCommissionA", 0)`,
)
@Check(`"blockRateD" >= 0 AND commissionRateB <= 1`)
export class Settings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', default: 0 })
  fixedCommissionA: number;

  @Column({ type: 'decimal', default: 0 })
  commissionRateB: number;

  @Column({ type: 'decimal', default: 0 })
  blockRateD: number;
}
