import { IsOptional, IsBoolean, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  gdprConsent?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  cookiePreferences?: {
    necessary?: boolean;
    analytics?: boolean;
    marketing?: boolean;
  };
}

