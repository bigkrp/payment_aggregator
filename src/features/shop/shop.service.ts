import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shop } from '@/repository';
import { AddShopDto } from './dto';
import { CustomResponse } from '@/shared';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
  ) {}
  async addShop({
    name,
    commissionRate,
  }: AddShopDto): Promise<CustomResponse<{ id: number }>> {
    const existShop = await this.shopRepository.findOne({
      where: { name },
    });

    if (existShop) {
      throw new BadRequestException('Shop already exist');
    }

    const shop = this.shopRepository.create({
      name,
      commissionRateC: commissionRate,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const savedShop = await this.shopRepository.save(shop);

    return { status: 'success', data: { id: savedShop.id } };
  }
}
