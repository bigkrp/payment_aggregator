import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { Settings } from '@/repository';
import { SetSystemSettingsDto } from './dto';

describe('SettingsController', () => {
  let controller: SettingsController;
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
      controllers: [SettingsController],
      providers: [SettingsService],
    }).compile();

    controller = module.get<SettingsController>(SettingsController);
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('setSystemSettings controller method', () => {
    it('should call service method with valid parameters', async () => {
      const dto = new SetSystemSettingsDto();
      dto.commissionRate = 0.05;
      dto.fixedCommission = 100;
      dto.blockRate = 0.02;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(0);

      const result = await controller.setSystemSettings(dto);
      expect(result).toEqual({ status: 'success' });
    });

    it('should fail when commissionRate is missing', async () => {
      const dto = new SetSystemSettingsDto();
      dto.fixedCommission = 100;
      dto.blockRate = 0.02;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(1);
      expect(validationErrors[0].property).toBe('commissionRate');
      expect(validationErrors[0].constraints).toHaveProperty('isNumber');
    });

    it('should fail when fixedCommission is missing', async () => {
      const dto = new SetSystemSettingsDto();
      dto.commissionRate = 0.05;
      dto.blockRate = 0.02;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(1);
      expect(validationErrors[0].property).toBe('fixedCommission');
      expect(validationErrors[0].constraints).toHaveProperty('isNumber');
    });

    it('should fail when blockRate is missing', async () => {
      const dto = new SetSystemSettingsDto();
      dto.commissionRate = 0.05;
      dto.fixedCommission = 100;

      const validationErrors = await validate(dto);
      expect(validationErrors).toHaveLength(1);
      expect(validationErrors[0].property).toBe('blockRate');
      expect(validationErrors[0].constraints).toHaveProperty('isNumber');
    });
  });
});
