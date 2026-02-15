import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert } from './alert.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationsService } from '../notifications/notifications.service';
import { MarketService } from '../market/market.service';
import { User } from '../users/user.entity';

@Injectable()
export class AlertsService {
    private readonly logger = new Logger(AlertsService.name);

    constructor(
        @InjectRepository(Alert)
        private alertsRepository: Repository<Alert>,
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        private notificationsService: NotificationsService,
        private marketService: MarketService,
    ) { }

    create(createAlertDto: CreateAlertDto, userId: number) {
        const alert = this.alertsRepository.create({
            ...createAlertDto,
            user: { id: userId }
        });
        return this.alertsRepository.save(alert);
    }

    findAll(userId: number) {
        return this.alertsRepository.find({ 
            where: { user: { id: userId } },
            order: { id: 'DESC' } 
        });
    }

    async remove(id: number, userId: number) {
        await this.alertsRepository.delete({ id, user: { id: userId } });
    }

    async toggle(id: number, userId: number) {
        const alert = await this.alertsRepository.findOne({
            where: { id, user: { id: userId } }
        });
        if (alert) {
            alert.active = !alert.active;
            // If re-enabling, reset triggered status? Maybe. Let's assume yes.
            if (alert.active) alert.triggered = false;
            return this.alertsRepository.save(alert);
        }
    }

    @Cron(CronExpression.EVERY_5_SECONDS)
    async handleCron() {
        const activeAlerts = await this.alertsRepository.find({ 
            where: { active: true, triggered: false },
            relations: ['user']
        });
        if (activeAlerts.length === 0) return;

        const assets = [...new Set(activeAlerts.map(a => a.asset))];
        // Map local asset names to CoinGecko IDs when necessary (commodities have different ids)
        const assetToCgId: Record<string, string> = {
            'bitcoin': 'bitcoin',
            'ethereum': 'ethereum',
            'solana': 'solana',
            'binance-coin': 'binancecoin',
            'cardano': 'cardano',
            'gold': 'tether-gold', // CoinGecko uses tether-gold for XAU
            'silver': 'kinesis-silver', // CoinGecko id for silver token
            // forex handled elsewhere; include if needed
            'eur': 'eur', 'jpy': 'jpy', 'gbp': 'gbp', 'aud': 'aud', 'cad': 'cad', 'chf': 'chf'
        };

        const ids = assets.map(a => assetToCgId[a] || a).join(',');

        try {
                const response = await fetch(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
                );
                const prices = await response.json();

                for (const alert of activeAlerts) {
                    // handle RSI-based alerts separately
                    if (alert.condition === 'rsi_above' || alert.condition === 'rsi_below') {
                        try {
                            const stats = await this.marketService.getMarketStats(alert.asset);
                            const rsi = stats?.rsi;
                            if (rsi === undefined || rsi === null) continue;
                            const rsiValue = Number(rsi);
                            if (
                                (alert.condition === 'rsi_above' && rsiValue > alert.target) ||
                                (alert.condition === 'rsi_below' && rsiValue < alert.target)
                            ) {
                                alert.triggered = true;
                                alert.price = rsiValue; // Store the RSI value in the alert
                                await this.alertsRepository.save(alert);

                                const assetLabelMap: Record<string, string> = {
                                    gold: 'XAU',
                                    silver: 'XAG',
                                };
                                const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
                                const fmtRsi = (v: number) => `${Number(v).toFixed(2)}`;

                                await this.notificationsService.create({
                                    message: `${assetLabel} RSI ${alert.condition === 'rsi_above' ? '>' : '<'} ${fmtRsi(alert.target)} triggered at ${fmtRsi(rsiValue)}`,
                                    asset: alert.asset,
                                    price: rsiValue,
                                    target: alert.target,
                                    condition: alert.condition,
                                    user: alert.user,
                                });
                                this.logger.log(`🔔 ALERT TRIGGERED: ${assetLabel} RSI ${fmtRsi(rsiValue)} (Target: ${fmtRsi(alert.target)})`);
                            }
                        } catch (e) {
                            this.logger.error('Error computing RSI for alert', e.message || e);
                        }
                        continue;
                    }

                    const cgId = assetToCgId[alert.asset] || alert.asset;
                    const price = prices[cgId]?.usd;
                    if (!price) continue;

                    if (
                        (alert.condition === 'above' && price >= alert.target) ||
                        (alert.condition === 'below' && price <= alert.target)
                    ) {
                        alert.triggered = true;
                        await this.alertsRepository.save(alert);

                        const assetLabelMap: Record<string, string> = {
                            gold: 'XAU',
                            silver: 'XAG',
                        };
                        const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
                        const fmt = (v: number) => `${Number(v).toFixed(2)}$`;

                        // Create a notification in DB with formatted prices and asset code
                        await this.notificationsService.create({
                            message: `${assetLabel} ${alert.condition === 'above' ? '>' : '<'} ${fmt(alert.target)} triggered at ${fmt(price)}`,
                            asset: alert.asset,
                            price,
                            target: alert.target,
                            condition: alert.condition,
                            user: alert.user,
                        });
                        this.logger.log(`🔔 ALERT TRIGGERED: ${assetLabel} reached ${fmt(price)} (Target: ${fmt(alert.target)})`);
                    }
                }
        } catch (error) {
            this.logger.error('Error fetching prices for alerts', error.message);
        }
    }
}
