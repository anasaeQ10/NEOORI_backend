import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Content } from '../contents/entities/content.entity';
import { JobOffer } from '../job-offers/entities/job-offer.entity';
import { Room } from '../rooms/entities/room.entity';
import { Profile } from '../profiles/entities/profile.entity';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../common/services/redis.service';

interface FeedItem {
  id: string;
  type: 'content' | 'job_offer' | 'room';
  data: any;
  score: number;
}

@Injectable()
export class FeedService {
  constructor(
    @InjectRepository(Content)
    private contentsRepository: Repository<Content>,
    @InjectRepository(JobOffer)
    private jobOffersRepository: Repository<JobOffer>,
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
    private redisService: RedisService,
    private configService: ConfigService,
  ) {}

  async getPersonalizedFeed(userId: string, page: number = 1, limit: number = 20): Promise<FeedItem[]> {
    const cacheKey = `feed:${userId}:${page}`;
    const cacheTTL = parseInt(this.configService.get('REDIS_TTL') || '300', 10);

    // Try to get from cache
    const cached = await this.redisService.get<FeedItem[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Get user profile
    const profile = await this.profilesRepository.findOne({ where: { userId } });

    // Fetch contents
    const contents = await this.contentsRepository.find({
      where: { isPublished: true },
      order: { publishedAt: 'DESC' },
      take: 50,
    });

    // Fetch job offers
    const jobOffers = await this.jobOffersRepository.find({
      order: { publishedAt: 'DESC' },
      take: 30,
    });

    // Fetch rooms
    const rooms = await this.roomsRepository.find({
      where: { isPrivate: false },
      take: 20,
    });

    // Calculate scores and create feed items
    const feedItems: FeedItem[] = [];

    // Add contents
    for (const content of contents) {
      const score = this.calculateContentScore(content, profile);
      feedItems.push({
        id: content.id,
        type: 'content',
        data: content,
        score,
      });
    }

    // Add job offers
    for (const jobOffer of jobOffers) {
      const score = this.calculateJobOfferScore(jobOffer, profile);
      feedItems.push({
        id: jobOffer.id,
        type: 'job_offer',
        data: jobOffer,
        score,
      });
    }

    // Add rooms
    for (const room of rooms) {
      const score = this.calculateRoomScore(room, profile);
      feedItems.push({
        id: room.id,
        type: 'room',
        data: room,
        score,
      });
    }

    // Sort by score
    feedItems.sort((a, b) => b.score - a.score);

    // Paginate
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedItems = feedItems.slice(start, end);

    // Cache the result
    await this.redisService.set(cacheKey, paginatedItems, cacheTTL);

    return paginatedItems;
  }

  private calculateContentScore(content: Content, profile: Profile | null): number {
    let score = 0;

    // Tag matching (40% weight)
    if (profile?.interests) {
      const userTags = [
        ...(profile.interests.jobs || []),
        ...(profile.interests.themes || []),
      ];
      const matchingTags = content.tags?.filter((tag) =>
        userTags.some((userTag) => userTag.toLowerCase().includes(tag.toLowerCase())),
      ).length || 0;
      score += (matchingTags / Math.max(content.tags?.length || 1, 1)) * 40;
    }

    // Freshness (30% weight)
    if (content.publishedAt) {
      const daysSincePublication = (Date.now() - new Date(content.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
      const freshnessScore = Math.max(0, 30 - daysSincePublication);
      score += Math.min(freshnessScore, 30);
    }

    // Engagement (30% weight)
    const engagementScore = (content.likesCount * 0.1 + content.viewsCount * 0.05 + content.savesCount * 0.15);
    score += Math.min(engagementScore, 30);

    return score;
  }

  private calculateJobOfferScore(jobOffer: JobOffer, profile: Profile | null): number {
    let score = 0;

    // Keyword matching (50% weight)
    if (profile?.interests?.jobs && jobOffer.keywords) {
      const matchingKeywords = jobOffer.keywords.filter((keyword) =>
        profile.interests.jobs.some((job) => job.toLowerCase().includes(keyword.toLowerCase())),
      ).length;
      score += (matchingKeywords / Math.max(jobOffer.keywords.length, 1)) * 50;
    }

    // Freshness (30% weight)
    if (jobOffer.publishedAt) {
      const daysSincePublication = (Date.now() - new Date(jobOffer.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
      const freshnessScore = Math.max(0, 30 - daysSincePublication);
      score += Math.min(freshnessScore, 30);
    }

    // Engagement (20% weight)
    const engagementScore = (jobOffer.savesCount * 0.2 + jobOffer.viewsCount * 0.1);
    score += Math.min(engagementScore, 20);

    return score;
  }

  private calculateRoomScore(room: Room, profile: Profile | null): number {
    let score = 50; // Base score

    // Could add more sophisticated scoring based on user interests
    // For now, return a base score
    return score;
  }

  async invalidateFeedCache(userId: string): Promise<void> {
    // Invalidate all feed pages for this user
    const keys = await this.redisService.getClient().keys(`feed:${userId}:*`);
    if (keys.length > 0) {
      await Promise.all(keys.map((key) => this.redisService.del(key)));
    }
  }
}

