import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Interaction, InteractionType } from './entities/interaction.entity';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { RewardsService } from '../rewards/rewards.service';

@Injectable()
export class InteractionsService {
  constructor(
    @InjectRepository(Interaction)
    private interactionsRepository: Repository<Interaction>,
    private rewardsService: RewardsService,
  ) {}

  async create(userId: string, createInteractionDto: CreateInteractionDto): Promise<Interaction> {
    const interaction = this.interactionsRepository.create({
      userId,
      ...createInteractionDto,
    });

    const saved = await this.interactionsRepository.save(interaction);

    // Check for reward triggers
    await this.rewardsService.checkAndAwardRewards(userId, createInteractionDto.type, createInteractionDto);

    return saved;
  }

  async getUserInteractions(userId: string, type?: InteractionType): Promise<Interaction[]> {
    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    return this.interactionsRepository.find({
      where,
      relations: ['content', 'jobOffer'],
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async getContentInteractions(contentId: string): Promise<Interaction[]> {
    return this.interactionsRepository.find({
      where: { contentId },
      relations: ['user'],
    });
  }
}

