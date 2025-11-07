import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Settings')
@Controller('settings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get user settings' })
  async getMySettings(@CurrentUser() user: User) {
    return this.settingsService.findOne(user.id);
  }

  @Put('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update user settings' })
  async updateMySettings(
    @CurrentUser() user: User,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ) {
    return this.settingsService.update(user.id, updateSettingsDto);
  }

  @Post('gdpr-consent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update GDPR consent' })
  async updateGdprConsent(
    @CurrentUser() user: User,
    @Body('consent') consent: boolean,
  ) {
    return this.settingsService.updateGdprConsent(user.id, consent);
  }

  @Post('data-export')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request data export (RGPD)' })
  async requestDataExport(@CurrentUser() user: User) {
    return this.settingsService.requestDataExport(user.id);
  }

  @Post('data-deletion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request data deletion (RGPD)' })
  async requestDataDeletion(@CurrentUser() user: User) {
    return this.settingsService.requestDataDeletion(user.id);
  }
}

