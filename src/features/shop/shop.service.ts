import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shop } from '@/repository';
import { AddShopDto } from './dto';
import { CustomResponse, ERRORS, Logger } from '@/shared';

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
    Logger.info('Adding shop', { name, commissionRate });

    const existShop = await this.shopRepository.findOne({
      where: { name },
    });

    if (existShop) {
      Logger.error('Shop already exists', { name });
      throw new BadRequestException(ERRORS.SHOP.ALREADY_EXISTS);
    }

    const shop = this.shopRepository.create({
      name,
      commissionRateC: commissionRate,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const savedShop = await this.shopRepository.save(shop);

    Logger.info('Shop created successfully', { shopId: savedShop.id, name });

    return { status: 'success', data: { id: savedShop.id } };
  }
}
