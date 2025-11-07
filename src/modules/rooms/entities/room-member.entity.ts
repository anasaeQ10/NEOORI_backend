import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Room } from './room.entity';

export enum RoomMemberRole {
  MEMBER = 'member',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

@Entity('room_members')
@Index(['userId', 'roomId'], { unique: true })
export class RoomMember extends BaseEntity {
  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.roomMemberships)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  roomId: string;

  @ManyToOne(() => Room, (room) => room.members)
  @JoinColumn({ name: 'roomId' })
  room: Room;

  @Column({
    type: 'enum',
    enum: RoomMemberRole,
    default: RoomMemberRole.MEMBER,
  })
  role: RoomMemberRole;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}

