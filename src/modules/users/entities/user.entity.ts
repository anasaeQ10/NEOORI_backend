import { Entity, Column, OneToOne, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Profile } from '../../profiles/entities/profile.entity';
import { Interaction } from '../../interactions/entities/interaction.entity';
import { UserReward } from '../../rewards/entities/user-reward.entity';
import { RoomMember } from '../../rooms/entities/room-member.entity';

export enum UserRole {
  USER = 'user',
  PARTNER_ADMIN = 'partner_admin',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  VERIFIED = 'verified',
  PENDING = 'pending',
}

@Entity('users')
@Index(['email'])
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column({ nullable: true })
  googleId: string;

  @Column({ nullable: true })
  linkedinId: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING,
  })
  status: UserStatus;

  @Column({ nullable: true })
  refreshToken: string;

  @Column('jsonb', { nullable: true })
  loginHistory: Array<{
    date: Date;
    ip: string;
    device: string;
  }>;

  // Relations
  @OneToOne(() => Profile, (profile) => profile.user, { cascade: true })
  profile: Profile;

  @OneToMany(() => Interaction, (interaction) => interaction.user)
  interactions: Interaction[];

  @OneToMany(() => UserReward, (userReward) => userReward.user)
  rewards: UserReward[];

  @OneToMany(() => RoomMember, (roomMember) => roomMember.user)
  roomMemberships: RoomMember[];
}

