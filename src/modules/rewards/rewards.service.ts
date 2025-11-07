import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserReward } from './entities/user-reward.entity';
import { Reward, RewardType, BadgeType } from './entities/reward.entity';
import { InteractionType } from '../interactions/entities/interaction.entity';
import { ProfilesService } from '../profiles/profiles.service';

@Injectable()
export class RewardsService {
  constructor(
    @InjectRepository(UserReward)
    private userRewardsRepository: Repository<UserReward>,
    @InjectRepository(Reward)
    private rewardsRepository: Repository<Reward>,
    private profilesService: ProfilesService,
  ) {}

  async checkAndAwardRewards(
    userId: string,
    interactionType: InteractionType,
    metadata?: any,
  ): Promise<void> {
    // Check for profile completion
    const profile = await this.profilesService.findOne(userId);
    if (profile.completenessPercentage >= 100) {
      await this.awardBadge(userId, BadgeType.PROFILE_COMPLETE);
    }

    // Check for first article read
    if (interactionType === InteractionType.VIEW && metadata?.contentId) {
      const existingReads = await this.userRewardsRepository.count({
        where: { user: { id: userId }, reward: { badgeType: BadgeType.FIRST_ARTICLE_READ } },
      });
      if (existingReads === 0) {
        await this.awardBadge(userId, BadgeType.FIRST_ARTICLE_READ);
        await this.addPoints(userId, 50);
      }
    }

    // Check for first job saved
    if (interactionType === InteractionType.SAVE && metadata?.jobOfferId) {
      const existingSaves = await this.userRewardsRepository.count({
        where: { user: { id: userId }, reward: { badgeType: BadgeType.FIRST_JOB_SAVED } },
      });
      if (existingSaves === 0) {
        await this.awardBadge(userId, BadgeType.FIRST_JOB_SAVED);
        await this.addPoints(userId, 100);
      }
    }
  }

  async awardBadge(userId: string, badgeType: BadgeType): Promise<UserReward> {
    // Check if already awarded
    const existing = await this.userRewardsRepository.findOne({
      where: {
        user: { id: userId },
        reward: { badgeType },
      },
      relations: ['reward'],
    });

    if (existing) {
      return existing;
    }

    // Find or create reward
    let reward = await this.rewardsRepository.findOne({
      where: { badgeType, type: RewardType.BADGE },
    });

    if (!reward) {
      reward = this.rewardsRepository.create({
        name: badgeType,
        type: RewardType.BADGE,
        badgeType,
      });
      await this.rewardsRepository.save(reward);
    }

    // Award to user
    const userReward = this.userRewardsRepository.create({
      userId,
      rewardId: reward.id,
    });
    return this.userRewardsRepository.save(userReward);
  }

  async addPoints(userId: string, points: number): Promise<UserReward> {
    let userReward = await this.userRewardsRepository.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    if (!userReward) {
      userReward = this.userRewardsRepository.create({
        userId,
        totalPoints: 0,
        level: 1,
      });
    }

    userReward.totalPoints += points;
    userReward.level = Math.floor(userReward.totalPoints / 1000) + 1;

    return this.userRewardsRepository.save(userReward);
  }

  async getUserRewards(userId: string): Promise<UserReward[]> {
    return this.userRewardsRepository.find({
      where: { userId },
      relations: ['reward'],
      order: { createdAt: 'DESC' },
    });
  }

  async getUserStats(userId: string): Promise<{ totalPoints: number; level: number; badges: number }> {
    const rewards = await this.getUserRewards(userId);
    const latest = rewards[0] || { totalPoints: 0, level: 1 };
    const badges = rewards.filter((r) => r.reward.type === RewardType.BADGE).length;

    return {
      totalPoints: latest.totalPoints,
      level: latest.level,
      badges,
    };
  }
}

