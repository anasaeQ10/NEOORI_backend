import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('profiles')
export class Profile extends BaseEntity {
  @Column({ unique: true })
  userId: string;

  @OneToOne(() => User, (user) => user.profile)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  currentJob: string;

  @Column({ nullable: true })
  currentCompany: string;

  // Objectifs
  @Column('simple-array', { nullable: true })
  objectives: string[]; // recherche_emploi, reconversion, montee_competence

  // Centres d'intérêt
  @Column('jsonb', { nullable: true })
  interests: {
    jobs: string[];
    themes: string[];
    softSkills: string[];
  };

  // Préférences
  @Column('jsonb', { nullable: true })
  preferences: {
    contentTypes: string[]; // videos, games, articles
    pace: string; // slow, normal, fast
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
  };

  @Column({ type: 'float', default: 0 })
  completenessPercentage: number;

  @Column('jsonb', { nullable: true })
  skills: Array<{
    name: string;
    level: number;
    validated: boolean;
  }>;
}

