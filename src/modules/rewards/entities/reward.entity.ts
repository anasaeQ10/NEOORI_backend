import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { UserReward } from './user-reward.entity';

export enum RewardType {
  BADGE = 'badge',
  POINTS = 'points',
  LEVEL = 'level',
}

export enum BadgeType {
  CURIOUS = 'curious',
  EXPERT = 'expert',
  CONSISTENCY = 'consistency',
  FIRST_JOB_SAVED = 'first_job_saved',
  PROFILE_COMPLETE = 'profile_complete',
  FIRST_ARTICLE_READ = 'first_article_read',
}

@Entity('rewards')
export class Reward extends BaseEntity {
  @Column()
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: RewardType,
  })
  type: RewardType;

  @Column({
    type: 'enum',
    enum: BadgeType,
    nullable: true,
  })
  badgeType: BadgeType;

  @Column({ type: 'int', nullable: true })
  pointsValue: number;

  @Column({ nullable: true })
  icon: string;

  @Column('jsonb', { nullable: true })
  conditions: Record<string, any>;

  @OneToMany(() => UserReward, (userReward) => userReward.reward)
  userRewards: UserReward[];
}

