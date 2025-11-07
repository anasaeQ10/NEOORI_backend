import { Entity, Column, ManyToOne, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Interaction } from '../../interactions/entities/interaction.entity';

export enum ContentType {
  ARTICLE = 'article',
  FORMATION = 'formation',
  VIDEO = 'video',
  FICHE_METIER = 'fiche_metier',
}

export enum ContentLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

@Entity('contents')
@Index(['type', 'publishedAt'])
@Index(['tags'])
export class Content extends BaseEntity {
  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({
    type: 'enum',
    enum: ContentType,
  })
  type: ContentType;

  @Column('text', { nullable: true })
  body: string;

  @Column({ nullable: true })
  videoUrl: string;

  @Column({ nullable: true })
  thumbnail: string;

  @Column({ nullable: true })
  author: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column({
    type: 'enum',
    enum: ContentLevel,
    nullable: true,
  })
  level: ContentLevel;

  @Column({ type: 'int', default: 0 })
  duration: number; // en minutes

  @Column({ type: 'float', default: 0 })
  qualityScore: number;

  @Column({ type: 'int', default: 0 })
  likesCount: number;

  @Column({ type: 'int', default: 0 })
  viewsCount: number;

  @Column({ type: 'int', default: 0 })
  savesCount: number;

  @Column({ type: 'boolean', default: false })
  isPublished: boolean;

  @Column({ nullable: true })
  publishedAt: Date;

  // Relations
  @OneToMany(() => Interaction, (interaction) => interaction.content)
  interactions: Interaction[];
}

