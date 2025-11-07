import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
  ) {}

  async create(profileData: Partial<Profile>): Promise<Profile> {
    const profile = this.profilesRepository.create(profileData);
    return this.profilesRepository.save(profile);
  }

  async findOne(userId: string): Promise<Profile> {
    const profile = await this.profilesRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  async update(userId: string, updateData: Partial<Profile>): Promise<Profile> {
    const profile = await this.findOne(userId);
    Object.assign(profile, updateData);

    // Calculate completeness
    profile.completenessPercentage = this.calculateCompleteness(profile);

    return this.profilesRepository.save(profile);
  }

  private calculateCompleteness(profile: Profile): number {
    let completedFields = 0;
    const totalFields = 10;

    if (profile.firstName) completedFields++;
    if (profile.lastName) completedFields++;
    if (profile.photo) completedFields++;
    if (profile.location) completedFields++;
    if (profile.currentJob) completedFields++;
    if (profile.objectives && profile.objectives.length > 0) completedFields++;
    if (profile.interests?.jobs && profile.interests.jobs.length > 0) completedFields++;
    if (profile.interests?.themes && profile.interests.themes.length > 0) completedFields++;
    if (profile.skills && profile.skills.length > 0) completedFields++;
    if (profile.preferences) completedFields++;

    return Math.round((completedFields / totalFields) * 100);
  }

  async delete(userId: string): Promise<void> {
    await this.profilesRepository.delete({ userId });
  }
}

