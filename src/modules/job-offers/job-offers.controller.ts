import {
  Controller,
  Get,
  Param,
  Query,
  Post,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JobOffersService } from './job-offers.service';
import { FilterJobOfferDto } from './dto/filter-job-offer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Job Offers')
@Controller('job-offers')
export class JobOffersController {
  constructor(private jobOffersService: JobOffersService) {}

  @Get()
  @ApiOperation({ summary: 'Search job offers' })
  async findAll(@Query() filterDto: FilterJobOfferDto) {
    return this.jobOffersService.findAll(filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job offer by ID' })
  async findOne(@Param('id') id: string) {
    const offer = await this.jobOffersService.findOne(id);
    await this.jobOffersService.incrementViews(id);
    return offer;
  }

  @Post(':id/save')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Save a job offer' })
  async saveJobOffer(@CurrentUser() user: User, @Param('id') id: string) {
    await this.jobOffersService.saveJobOffer(user.id, id);
    return { message: 'Job offer saved successfully' };
  }

  @Post('sync')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync job offers from France Travail (Admin only)' })
  async sync() {
    const count = await this.jobOffersService.syncFromFranceTravail();
    return { message: `Synced ${count} job offers` };
  }
}

