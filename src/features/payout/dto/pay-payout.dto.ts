import { IsNumber } from 'class-validator';

export class PayPayoutDto {
  @IsNumber()
  shopId: number;
}
