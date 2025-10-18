import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment, Payout, Settings, Shop } from '../src/repository';
import {
  PaymentModule,
  SettingsModule,
  PayoutModule,
  ShopModule,
} from '../src/features';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: ':memory:',
      entities: [Payment, Payout, Settings, Shop],
      synchronize: true,
    }),
    PaymentModule,
    SettingsModule,
    PayoutModule,
    ShopModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppE2EModule {}
