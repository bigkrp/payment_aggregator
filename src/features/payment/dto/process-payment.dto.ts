import { IsArray, IsNumber } from 'class-validator';

export class ProcessPaymentDto {
  @IsArray()
  @IsNumber({}, { each: true })
  ids: number[];
}
