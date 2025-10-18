import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class AddShopDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  commissionRate: number;
}
