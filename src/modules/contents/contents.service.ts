import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Content, ContentType, ContentLevel } from './entities/content.entity';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { FilterContentDto } from './dto/filter-content.dto';

@Injectable()
export class ContentsService {
  constructor(
    @InjectRepository(Content)
    private contentsRepository: Repository<Content>,
  ) {}

  async create(createContentDto: CreateContentDto): Promise<Content> {
    const content = this.contentsRepository.create({
      ...createContentDto,
      publishedAt: createContentDto.isPublished ? new Date() : null,
    });
    return this.contentsRepository.save(content);
  }

  async findAll(filterDto: FilterContentDto): Promise<Content[]> {
    const where: FindOptionsWhere<Content> = {
      isPublished: true,
    };

    if (filterDto.type) {
      where.type = filterDto.type as ContentType;
    }

    if (filterDto.level) {
      where.level = filterDto.level as ContentLevel;
    }

    const query = this.contentsRepository.createQueryBuilder('content')
      .where(where);

    if (filterDto.tags && filterDto.tags.length > 0) {
      query.andWhere('content.tags && ARRAY[:...tags]', { tags: filterDto.tags });
    }

    if (filterDto.search) {
      query.andWhere(
        '(content.title ILIKE :search OR content.description ILIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    return query
      .orderBy('content.publishedAt', 'DESC')
      .take(filterDto.limit || 20)
      .skip((filterDto.page - 1) * (filterDto.limit || 20))
      .getMany();
  }

  async findOne(id: string): Promise<Content> {
    const content = await this.contentsRepository.findOne({ where: { id } });
    if (!content) {
      throw new NotFoundException('Content not found');
    }
    return content;
  }

  async update(id: string, updateContentDto: UpdateContentDto): Promise<Content> {
    const content = await this.findOne(id);
    Object.assign(content, updateContentDto);

    if (updateContentDto.isPublished && !content.publishedAt) {
      content.publishedAt = new Date();
    }

    return this.contentsRepository.save(content);
  }

  async delete(id: string): Promise<void> {
    await this.contentsRepository.softDelete(id);
  }

  async incrementViews(id: string): Promise<void> {
    await this.contentsRepository.increment({ id }, 'viewsCount', 1);
  }

  async incrementLikes(id: string): Promise<void> {
    await this.contentsRepository.increment({ id }, 'likesCount', 1);
  }

  async incrementSaves(id: string): Promise<void> {
    await this.contentsRepository.increment({ id }, 'savesCount', 1);
  }
}

