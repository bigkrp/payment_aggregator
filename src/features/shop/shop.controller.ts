import { Body, Controller, Post } from '@nestjs/common';
import { ShopService } from './shop.service';
import { AddShopDto } from './dto';

@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post()
  addShop(@Body() addShopDto: AddShopDto) {
    return this.shopService.addShop(addShopDto);
  }
}
