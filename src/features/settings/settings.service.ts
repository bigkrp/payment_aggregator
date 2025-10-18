import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from '@/repository';
import { SetSystemSettingsDto } from './dto';
import { CustomResponse, Logger } from '@/shared';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private readonly settingsRepository: Repository<Settings>,
  ) {}

  async setSystemSettings({
    commissionRate,
    fixedCommission,
    blockRate,
  }: SetSystemSettingsDto): Promise<CustomResponse<void>> {
    Logger.info('Setting system settings', {
      commissionRate,
      fixedCommission,
      blockRate,
    });

    const settings = await this.settingsRepository.findOne({
      select: ['id'],
      where: {},
    });

    if (settings) {
      settings.commissionRateB = commissionRate;
      settings.fixedCommissionA = fixedCommission;
      settings.blockRateD = blockRate;
      await this.settingsRepository.save(settings);
      Logger.info('System settings updated successfully');
      return { status: 'success' };
    }

    await this.settingsRepository.save({
      commissionRateB: commissionRate,
      fixedCommissionA: fixedCommission,
      blockRateD: blockRate,
    });

    Logger.info('System settings created successfully');
    return { status: 'success' };
  }
}
