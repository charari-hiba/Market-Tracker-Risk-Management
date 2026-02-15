import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlertsService } from './alerts.service';
import { AlertsController } from './alerts.controller';
import { Alert } from './alert.entity';
import { User } from '../users/user.entity';
import { NotificationsModule } from '../notifications/notifications.module';
import { MarketModule } from '../market/market.module';

@Module({
    imports: [TypeOrmModule.forFeature([Alert, User]), NotificationsModule, MarketModule],
    controllers: [AlertsController],
    providers: [AlertsService],
})
export class AlertsModule { }
