import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { RoomMember } from './room-member.entity';

export enum RoomType {
  PARTNER = 'partner',
  THEMATIC = 'thematic',
  COMMUNITY = 'community',
}

@Entity('rooms')
export class Room extends BaseEntity {
  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({ nullable: true })
  image: string;

  @Column({ nullable: true })
  logo: string;

  @Column({
    type: 'enum',
    enum: RoomType,
    default: RoomType.THEMATIC,
  })
  type: RoomType;

  @Column({ type: 'boolean', default: false })
  isPrivate: boolean;

  @Column('jsonb', { nullable: true })
  resources: Array<{
    type: string;
    url: string;
    title: string;
  }>;

  @Column('jsonb', { nullable: true })
  events: Array<{
    title: string;
    date: Date;
    description: string;
  }>;

  @OneToMany(() => RoomMember, (member) => member.room)
  members: RoomMember[];
}

