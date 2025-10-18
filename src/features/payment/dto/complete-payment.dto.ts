import { IsArray, IsNumber } from 'class-validator';

export class CompletePaymentDto {
  @IsArray()
  @IsNumber({}, { each: true })
  ids: number[];
}
