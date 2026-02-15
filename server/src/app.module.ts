import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AlertsModule } from './alerts/alerts.module';
import { Alert } from './alerts/alert.entity';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { MarketModule } from './market/market.module';
import { MarketPrice } from './market/market.entity';
import { NotificationsModule } from './notifications/notifications.module';
import { Notification } from './notifications/notification.entity';
import { RiskModule } from './risk/risk.module';
import { RiskCalculation } from './risk/entities/risk-calculation.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Postgre',
      database: 'Market_tracker',
      entities: [Alert, User, MarketPrice, Notification, RiskCalculation],
      synchronize: true,
    }),
    ScheduleModule.forRoot(),
    AlertsModule,
    AuthModule,
    UsersModule,
    MarketModule,
    NotificationsModule,
    RiskModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
