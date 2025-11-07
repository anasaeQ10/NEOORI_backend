import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from './entities/settings.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private settingsRepository: Repository<Settings>,
  ) {}

  async findOne(userId: string): Promise<Settings> {
    let settings = await this.settingsRepository.findOne({ where: { userId } });
    if (!settings) {
      settings = this.settingsRepository.create({
        userId,
        gdprConsent: false,
        cookiePreferences: {
          necessary: true,
          analytics: false,
          marketing: false,
        },
      });
      settings = await this.settingsRepository.save(settings);
    }
    return settings;
  }

  async update(userId: string, updateSettingsDto: UpdateSettingsDto): Promise<Settings> {
    let settings = await this.settingsRepository.findOne({ where: { userId } });

    if (!settings) {
      settings = this.settingsRepository.create({ userId, ...updateSettingsDto });
    } else {
      Object.assign(settings, updateSettingsDto);
    }

    // Track data history
    if (!settings.dataHistory) {
      settings.dataHistory = [];
    }
    settings.dataHistory.push({
      date: new Date(),
      type: 'update',
      changes: updateSettingsDto,
    });

    return this.settingsRepository.save(settings);
  }

  async updateGdprConsent(userId: string, consent: boolean): Promise<Settings> {
    const settings = await this.findOne(userId);
    settings.gdprConsent = consent;
    settings.gdprConsentDate = new Date();
    return this.settingsRepository.save(settings);
  }

  async requestDataExport(userId: string): Promise<Settings> {
    const settings = await this.findOne(userId);
    settings.dataExportRequested = true;
    settings.dataExportDate = new Date();
    return this.settingsRepository.save(settings);
  }

  async requestDataDeletion(userId: string): Promise<Settings> {
    const settings = await this.findOne(userId);
    settings.deletionRequested = true;
    settings.deletionDate = new Date();
    return this.settingsRepository.save(settings);
  }
}

