import { IsNumber } from 'class-validator';

export class SetPaymentDto {
  @IsNumber()
  shopId: number;

  @IsNumber()
  amount: number;
}
