import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TerminusModule } from '@nestjs/terminus';
import { BullModule } from '@nestjs/bull';

// Configuration
import { databaseConfig } from './config/database.config';
import { redisConfig } from './config/redis.config';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { FeedModule } from './modules/feed/feed.module';
import { ContentsModule } from './modules/contents/contents.module';
import { JobOffersModule } from './modules/job-offers/job-offers.module';
import { InteractionsModule } from './modules/interactions/interactions.module';
import { RewardsModule } from './modules/rewards/rewards.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SettingsModule } from './modules/settings/settings.module';
import { HealthModule } from './common/health/health.module';
import { ServicesModule } from './common/services/services.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Global services
    ServicesModule,

    // Rate limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ttl: config.get('RATE_LIMIT_TTL') || 60,
        limit: config.get('RATE_LIMIT_MAX') || 100,
      }),
    }),

    // Database
    TypeOrmModule.forRootAsync(databaseConfig),

    // Redis & Bull
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: redisConfig,
    }),

    // Health checks
    TerminusModule,
    HealthModule,

    // Business modules
    AuthModule,
    UsersModule,
    ProfilesModule,
    FeedModule,
    ContentsModule,
    JobOffersModule,
    InteractionsModule,
    RewardsModule,
    RoomsModule,
    NotificationsModule,
    SettingsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

