import { IsInt, IsNumber } from 'class-validator';

export class SetSystemSettingsDto {
  @IsNumber()
  commissionRate: number;

  @IsNumber()
  @IsInt()
  fixedCommission: number;

  @IsNumber()
  blockRate: number;
}
