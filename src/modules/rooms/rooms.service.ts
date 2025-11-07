import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { RoomMember, RoomMemberRole } from './entities/room-member.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
    @InjectRepository(RoomMember)
    private roomMembersRepository: Repository<RoomMember>,
  ) {}

  async create(createRoomDto: CreateRoomDto, creatorId: string): Promise<Room> {
    const room = this.roomsRepository.create(createRoomDto);
    const savedRoom = await this.roomsRepository.save(room);

    // Add creator as admin
    await this.roomMembersRepository.save({
      userId: creatorId,
      roomId: savedRoom.id,
      role: RoomMemberRole.ADMIN,
    });

    return savedRoom;
  }

  async findAll(isPrivate?: boolean): Promise<Room[]> {
    const where: any = {};
    if (isPrivate !== undefined) {
      where.isPrivate = isPrivate;
    }

    return this.roomsRepository.find({
      where,
      relations: ['members'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({
      where: { id },
      relations: ['members', 'members.user'],
    });
    if (!room) {
      throw new NotFoundException('Room not found');
    }
    return room;
  }

  async joinRoom(userId: string, roomId: string): Promise<RoomMember> {
    const room = await this.findOne(roomId);

    if (room.isPrivate) {
      throw new ForbiddenException('Cannot join private room');
    }

    const existing = await this.roomMembersRepository.findOne({
      where: { userId, roomId },
    });

    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        return this.roomMembersRepository.save(existing);
      }
      return existing;
    }

    const member = this.roomMembersRepository.create({
      userId,
      roomId,
      role: RoomMemberRole.MEMBER,
    });

    return this.roomMembersRepository.save(member);
  }

  async leaveRoom(userId: string, roomId: string): Promise<void> {
    const member = await this.roomMembersRepository.findOne({
      where: { userId, roomId },
    });

    if (member) {
      member.isActive = false;
      await this.roomMembersRepository.save(member);
    }
  }

  async update(id: string, updateRoomDto: UpdateRoomDto, userId: string): Promise<Room> {
    const room = await this.findOne(id);
    const member = await this.roomMembersRepository.findOne({
      where: { userId, roomId: id },
    });

    if (!member || (member.role !== RoomMemberRole.ADMIN && member.role !== RoomMemberRole.MODERATOR)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    Object.assign(room, updateRoomDto);
    return this.roomsRepository.save(room);
  }

  async delete(id: string, userId: string): Promise<void> {
    const room = await this.findOne(id);
    const member = await this.roomMembersRepository.findOne({
      where: { userId, roomId: id },
    });

    if (!member || member.role !== RoomMemberRole.ADMIN) {
      throw new ForbiddenException('Only admins can delete rooms');
    }

    await this.roomsRepository.softDelete(id);
  }

  async getUserRooms(userId: string): Promise<Room[]> {
    const memberships = await this.roomMembersRepository.find({
      where: { userId, isActive: true },
      relations: ['room'],
    });

    return memberships.map((m) => m.room);
  }
}

