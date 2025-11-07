import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Content } from '../../contents/entities/content.entity';
import { JobOffer } from '../../job-offers/entities/job-offer.entity';

export enum InteractionType {
  LIKE = 'like',
  SAVE = 'save',
  VIEW = 'view',
  FOLLOW = 'follow',
  SHARE = 'share',
  APPLY = 'apply',
  START_COURSE = 'start_course',
  COMPLETE_COURSE = 'complete_course',
  COACH_QUERY = 'coach_query',
}

@Entity('interactions')
@Index(['userId', 'type', 'createdAt'])
export class Interaction extends BaseEntity {
  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.interactions)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'enum',
    enum: InteractionType,
  })
  type: InteractionType;

  @Column({ nullable: true })
  contentId: string;

  @ManyToOne(() => Content, { nullable: true })
  @JoinColumn({ name: 'contentId' })
  content: Content;

  @Column({ nullable: true })
  jobOfferId: string;

  @ManyToOne(() => JobOffer, { nullable: true })
  @JoinColumn({ name: 'jobOfferId' })
  jobOffer: JobOffer;

  @Column({ type: 'int', nullable: true })
  watchDuration: number; // en secondes

  @Column({ type: 'float', nullable: true })
  progression: number; // pourcentage de progression dans une formation

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;
}

