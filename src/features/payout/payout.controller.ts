import { Body, Controller, Get, Post } from '@nestjs/common';
import { PayoutService } from './payout.service';
import { PayPayoutDto } from './dto';

@Controller('payouts')
export class PayoutController {
  constructor(private readonly payoutService: PayoutService) {}

  @Post()
  pay(@Body() body: PayPayoutDto) {
    return this.payoutService.pay(body);
  }

  @Get('balance')
  balance() {
    return this.payoutService.balance();
  }
}
