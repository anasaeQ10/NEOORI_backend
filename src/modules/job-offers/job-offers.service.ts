import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { JobOffer } from './entities/job-offer.entity';
import { RedisService } from '../../common/services/redis.service';
import { FilterJobOfferDto } from './dto/filter-job-offer.dto';

@Injectable()
export class JobOffersService {
  constructor(
    @InjectRepository(JobOffer)
    private jobOffersRepository: Repository<JobOffer>,
    private configService: ConfigService,
    private redisService: RedisService,
  ) {}

  async syncFromFranceTravail(): Promise<number> {
    const apiKey = this.configService.get('FRANCE_TRAVAIL_API_KEY');
    const apiUrl = this.configService.get('FRANCE_TRAVAIL_API_URL');

    if (!apiKey || !apiUrl) {
      throw new Error('France Travail API configuration missing');
    }

    try {
      // Fetch job offers from France Travail API
      const response = await axios.get(`${apiUrl}/offres`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        params: { limit: 100 },
      });

      let synced = 0;
      for (const offer of response.data.results || []) {
        const existing = await this.jobOffersRepository.findOne({
          where: { franceTravailId: offer.id },
        });

        if (!existing) {
          const jobOffer = this.jobOffersRepository.create({
            franceTravailId: offer.id,
            title: offer.intitule,
            description: offer.description,
            company: offer.entreprise?.nom,
            city: offer.lieuTravail?.libelle,
            contractType: offer.typeContrat,
            keywords: this.extractKeywords(offer),
            sourceUrl: offer.origineOffre?.urlOrigine,
            publishedAt: offer.dateCreation ? new Date(offer.dateCreation) : new Date(),
          });
          await this.jobOffersRepository.save(jobOffer);
          synced++;
        }
      }

      return synced;
    } catch (error) {
      throw new Error(`Failed to sync from France Travail: ${error.message}`);
    }
  }

  async findAll(filterDto: FilterJobOfferDto): Promise<JobOffer[]> {
    const cacheKey = `job_offers:${JSON.stringify(filterDto)}`;
    const cacheTTL = 300; // 5 minutes

    // Try cache
    const cached = await this.redisService.get<JobOffer[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const query = this.jobOffersRepository.createQueryBuilder('job_offer');

    if (filterDto.search) {
      query.where(
        '(job_offer.title ILIKE :search OR job_offer.description ILIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    if (filterDto.city) {
      query.andWhere('job_offer.city ILIKE :city', { city: `%${filterDto.city}%` });
    }

    if (filterDto.contractType) {
      query.andWhere('job_offer.contractType = :contractType', { contractType: filterDto.contractType });
    }

    if (filterDto.keywords && filterDto.keywords.length > 0) {
      query.andWhere('job_offer.keywords && ARRAY[:...keywords]', { keywords: filterDto.keywords });
    }

    const results = await query
      .orderBy('job_offer.publishedAt', 'DESC')
      .take(filterDto.limit || 20)
      .skip((filterDto.page - 1) * (filterDto.limit || 20))
      .getMany();

    // Cache results
    await this.redisService.set(cacheKey, results, cacheTTL);

    return results;
  }

  async findOne(id: string): Promise<JobOffer> {
    const jobOffer = await this.jobOffersRepository.findOne({ where: { id } });
    if (!jobOffer) {
      throw new NotFoundException('Job offer not found');
    }
    return jobOffer;
  }

  async saveJobOffer(userId: string, jobOfferId: string): Promise<void> {
    // This will be handled by the interactions service
    await this.jobOffersRepository.increment({ id: jobOfferId }, 'savesCount', 1);
  }

  async incrementViews(id: string): Promise<void> {
    await this.jobOffersRepository.increment({ id }, 'viewsCount', 1);
  }

  private extractKeywords(offer: any): string[] {
    const keywords: string[] = [];
    if (offer.intitule) keywords.push(...offer.intitule.split(' '));
    if (offer.romeCode) keywords.push(offer.romeCode);
    if (offer.romeLibelle) keywords.push(...offer.romeLibelle.split(' '));
    return [...new Set(keywords)].filter((k) => k.length > 2);
  }
}

