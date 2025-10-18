import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SettingsService } from './settings.service';
import { Settings } from '@/repository';

describe('SettingsService', () => {
  let service: SettingsService;
  let repository: Repository<Settings>;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Settings],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Settings]),
      ],
      providers: [SettingsService],
    }).compile();

    service = module.get<SettingsService>(SettingsService);
    repository = module.get<Repository<Settings>>('SettingsRepository');
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('setSystemSettings', () => {
    it('should create new settings when none exist', async () => {
      const dto = {
        commissionRate: 0.05,
        fixedCommission: 100,
        blockRate: 0.02,
      };

      const result = await service.setSystemSettings(dto);
      expect(result).toEqual({ status: 'success' });

      const savedSettings = await repository.findOneBy({});
      expect(savedSettings).toBeDefined();
      expect(savedSettings?.commissionRateB).toBe(0.05);
      expect(savedSettings?.fixedCommissionA).toBe(100);
      expect(savedSettings?.blockRateD).toBe(0.02);
    });

    it('should update existing settings', async () => {
      const existingSettings = new Settings();
      existingSettings.commissionRateB = 0.03;
      existingSettings.fixedCommissionA = 50;
      existingSettings.blockRateD = 0.01;
      await repository.save(existingSettings);

      const dto = {
        commissionRate: 0.08,
        fixedCommission: 200,
        blockRate: 0.03,
      };

      const result = await service.setSystemSettings(dto);
      expect(result).toEqual({ status: 'success' });

      const updatedSettings = await repository.findOneBy({});
      expect(updatedSettings).toBeDefined();
      expect(updatedSettings?.commissionRateB).toBe(0.08);
      expect(updatedSettings?.fixedCommissionA).toBe(200);
      expect(updatedSettings?.blockRateD).toBe(0.03);
    });
  });
});
