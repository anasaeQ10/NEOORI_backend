import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('Rooms')
@Controller('rooms')
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new room' })
  async create(@CurrentUser() user: User, @Body() createRoomDto: CreateRoomDto) {
    return this.roomsService.create(createRoomDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all public rooms' })
  async findAll(@Query('private') isPrivate?: string) {
    const privateFilter = isPrivate === 'true' ? true : isPrivate === 'false' ? false : undefined;
    return this.roomsService.findAll(privateFilter);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user rooms' })
  async getMyRooms(@CurrentUser() user: User) {
    return this.roomsService.getUserRooms(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get room by ID' })
  async findOne(@Param('id') id: string) {
    return this.roomsService.findOne(id);
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Join a room' })
  async joinRoom(@CurrentUser() user: User, @Param('id') id: string) {
    return this.roomsService.joinRoom(user.id, id);
  }

  @Post(':id/leave')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Leave a room' })
  async leaveRoom(@CurrentUser() user: User, @Param('id') id: string) {
    await this.roomsService.leaveRoom(user.id, id);
    return { message: 'Left room successfully' };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update room (Admin/Moderator only)' })
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
  ) {
    return this.roomsService.update(id, updateRoomDto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete room (Admin only)' })
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.roomsService.delete(id, user.id);
  }
}

