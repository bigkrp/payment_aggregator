import { Body, Controller, Post } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { SetSystemSettingsDto } from './dto';
import { CustomResponse } from '@/shared';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Post()
  async setSystemSettings(
    @Body() body: SetSystemSettingsDto,
  ): Promise<CustomResponse<void>> {
    return this.settingsService.setSystemSettings(body);
  }
}
