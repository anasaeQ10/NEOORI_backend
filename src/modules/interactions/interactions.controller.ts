import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InteractionsService } from './interactions.service';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { InteractionType } from './entities/interaction.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Interactions')
@Controller('interactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InteractionsController {
  constructor(private interactionsService: InteractionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create an interaction' })
  async create(
    @CurrentUser() user: User,
    @Body() createInteractionDto: CreateInteractionDto,
  ) {
    return this.interactionsService.create(user.id, createInteractionDto);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get user interactions' })
  async getMyInteractions(
    @CurrentUser() user: User,
    @Query('type') type?: InteractionType,
  ) {
    return this.interactionsService.getUserInteractions(user.id, type);
  }
}

