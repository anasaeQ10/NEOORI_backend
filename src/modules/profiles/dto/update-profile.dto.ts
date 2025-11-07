import { IsOptional, IsString, IsArray, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class InterestsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  jobs?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  themes?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  softSkills?: string[];
}

class PreferencesDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contentTypes?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pace?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  notifications?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  };
}

export class UpdateProfileDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  photo?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currentJob?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currentCompany?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  objectives?: string[];

  @ApiProperty({ required: false, type: InterestsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => InterestsDto)
  interests?: InterestsDto;

  @ApiProperty({ required: false, type: PreferencesDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => PreferencesDto)
  preferences?: PreferencesDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  skills?: Array<{
    name: string;
    level: number;
    validated: boolean;
  }>;
}

