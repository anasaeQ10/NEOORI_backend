import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Reward } from './reward.entity';

@Entity('user_rewards')
@Index(['userId', 'createdAt'])
export class UserReward extends BaseEntity {
  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.rewards)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  rewardId: string;

  @ManyToOne(() => Reward, (reward) => reward.userRewards)
  @JoinColumn({ name: 'rewardId' })
  reward: Reward;

  @Column({ type: 'int', default: 0 })
  totalPoints: number;

  @Column({ type: 'int', default: 1 })
  level: number;
}

