import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RewardsService } from './rewards.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Rewards')
@Controller('rewards')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RewardsController {
  constructor(private rewardsService: RewardsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get user rewards' })
  async getMyRewards(@CurrentUser() user: User) {
    return this.rewardsService.getUserRewards(user.id);
  }

  @Get('me/stats')
  @ApiOperation({ summary: 'Get user reward statistics' })
  async getMyStats(@CurrentUser() user: User) {
    return this.rewardsService.getUserStats(user.id);
  }
}

