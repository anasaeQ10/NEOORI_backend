import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Interaction } from '../../interactions/entities/interaction.entity';

@Entity('job_offers')
@Index(['franceTravailId'], { unique: true })
@Index(['publishedAt'])
@Index(['keywords'])
export class JobOffer extends BaseEntity {
  @Column({ unique: true })
  franceTravailId: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ nullable: true })
  company: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  contractType: string;

  @Column('simple-array', { nullable: true })
  keywords: string[];

  @Column({ nullable: true })
  sourceUrl: string;

  @Column({ nullable: true })
  publishedAt: Date;

  @Column({ type: 'int', default: 0 })
  savesCount: number;

  @Column({ type: 'int', default: 0 })
  viewsCount: number;

  // Relations
  @OneToMany(() => Interaction, (interaction) => interaction.jobOffer)
  interactions: Interaction[];
}

