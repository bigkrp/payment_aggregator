import { Body, Controller, Patch, Post } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { SetPaymentDto, ProcessPaymentDto, CompletePaymentDto } from './dto';
import { CustomResponse } from '@/shared';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  async setPayment(
    @Body() body: SetPaymentDto,
  ): Promise<CustomResponse<{ id: number }>> {
    return this.paymentService.setPayment(body);
  }

  @Patch('process')
  async process(
    @Body() body: ProcessPaymentDto,
  ): Promise<CustomResponse<number[]>> {
    return this.paymentService.process(body);
  }

  @Patch('complete')
  async complete(
    @Body() body: CompletePaymentDto,
  ): Promise<CustomResponse<number[]>> {
    return this.paymentService.complete(body);
  }
}
