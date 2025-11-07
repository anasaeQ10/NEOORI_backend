import { IsEnum, IsOptional, IsString, IsInt, IsNumber, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { InteractionType } from '../entities/interaction.entity';

export class CreateInteractionDto {
  @ApiProperty({ enum: InteractionType })
  @IsEnum(InteractionType)
  type: InteractionType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contentId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  jobOfferId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  watchDuration?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  progression?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

