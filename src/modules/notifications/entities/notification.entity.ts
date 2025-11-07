import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum NotificationType {
  COACH_IA = 'coach_ia',
  NEW_CONTENT = 'new_content',
  BADGE_EARNED = 'badge_earned',
  ROOM_UPDATE = 'room_update',
  JOB_MATCH = 'job_match',
  SYSTEM = 'system',
}

@Entity('notifications')
@Index(['userId', 'read', 'createdAt'])
export class Notification extends BaseEntity {
  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  title: string;

  @Column('text', { nullable: true })
  message: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ type: 'boolean', default: false })
  read: boolean;

  @Column({ nullable: true })
  readAt: Date;

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;
}

