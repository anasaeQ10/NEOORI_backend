import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('settings')
@Index(['userId'], { unique: true })
export class Settings extends BaseEntity {
  @Column({ unique: true })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  // RGPD
  @Column({ type: 'boolean', default: false })
  gdprConsent: boolean;

  @Column({ nullable: true })
  gdprConsentDate: Date;

  @Column('jsonb', { nullable: true })
  cookiePreferences: {
    necessary: boolean;
    analytics: boolean;
    marketing: boolean;
  };

  // Historique des modifications
  @Column('jsonb', { nullable: true })
  dataHistory: Array<{
    date: Date;
    type: string;
    changes: Record<string, any>;
  }>;

  // Export des données
  @Column({ type: 'boolean', default: false })
  dataExportRequested: boolean;

  @Column({ nullable: true })
  dataExportDate: Date;

  // Droit à l'oubli
  @Column({ type: 'boolean', default: false })
  deletionRequested: boolean;

  @Column({ nullable: true })
  deletionDate: Date;
}

