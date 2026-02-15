"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AlertsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const alert_entity_1 = require("./alert.entity");
const schedule_1 = require("@nestjs/schedule");
const notifications_service_1 = require("../notifications/notifications.service");
const market_service_1 = require("../market/market.service");
const user_entity_1 = require("../users/user.entity");
let AlertsService = AlertsService_1 = class AlertsService {
    alertsRepository;
    usersRepository;
    notificationsService;
    marketService;
    logger = new common_1.Logger(AlertsService_1.name);
    constructor(alertsRepository, usersRepository, notificationsService, marketService) {
        this.alertsRepository = alertsRepository;
        this.usersRepository = usersRepository;
        this.notificationsService = notificationsService;
        this.marketService = marketService;
    }
    create(createAlertDto, userId) {
        const alert = this.alertsRepository.create({
            ...createAlertDto,
            user: { id: userId }
        });
        return this.alertsRepository.save(alert);
    }
    findAll(userId) {
        return this.alertsRepository.find({
            where: { user: { id: userId } },
            order: { id: 'DESC' }
        });
    }
    async remove(id, userId) {
        await this.alertsRepository.delete({ id, user: { id: userId } });
    }
    async toggle(id, userId) {
        const alert = await this.alertsRepository.findOne({
            where: { id, user: { id: userId } }
        });
        if (alert) {
            alert.active = !alert.active;
            if (alert.active)
                alert.triggered = false;
            return this.alertsRepository.save(alert);
        }
    }
    async handleCron() {
        const activeAlerts = await this.alertsRepository.find({
            where: { active: true, triggered: false },
            relations: ['user']
        });
        if (activeAlerts.length === 0)
            return;
        const assets = [...new Set(activeAlerts.map(a => a.asset))];
        const assetToCgId = {
            'bitcoin': 'bitcoin',
            'ethereum': 'ethereum',
            'solana': 'solana',
            'binance-coin': 'binancecoin',
            'cardano': 'cardano',
            'gold': 'tether-gold',
            'silver': 'kinesis-silver',
            'eur': 'eur', 'jpy': 'jpy', 'gbp': 'gbp', 'aud': 'aud', 'cad': 'cad', 'chf': 'chf'
        };
        const ids = assets.map(a => assetToCgId[a] || a).join(',');
        try {
            const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
            const prices = await response.json();
            for (const alert of activeAlerts) {
                if (alert.condition === 'rsi_above' || alert.condition === 'rsi_below') {
                    try {
                        const stats = await this.marketService.getMarketStats(alert.asset);
                        const rsi = stats?.rsi;
                        if (rsi === undefined || rsi === null)
                            continue;
                        const rsiValue = Number(rsi);
                        if ((alert.condition === 'rsi_above' && rsiValue > alert.target) ||
                            (alert.condition === 'rsi_below' && rsiValue < alert.target)) {
                            alert.triggered = true;
                            alert.price = rsiValue;
                            await this.alertsRepository.save(alert);
                            const assetLabelMap = {
                                gold: 'XAU',
                                silver: 'XAG',
                            };
                            const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
                            const fmtRsi = (v) => `${Number(v).toFixed(2)}`;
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
                    }
                    catch (e) {
                        this.logger.error('Error computing RSI for alert', e.message || e);
                    }
                    continue;
                }
                const cgId = assetToCgId[alert.asset] || alert.asset;
                const price = prices[cgId]?.usd;
                if (!price)
                    continue;
                if ((alert.condition === 'above' && price >= alert.target) ||
                    (alert.condition === 'below' && price <= alert.target)) {
                    alert.triggered = true;
                    await this.alertsRepository.save(alert);
                    const assetLabelMap = {
                        gold: 'XAU',
                        silver: 'XAG',
                    };
                    const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
                    const fmt = (v) => `${Number(v).toFixed(2)}$`;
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
        }
        catch (error) {
            this.logger.error('Error fetching prices for alerts', error.message);
        }
    }
};
exports.AlertsService = AlertsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_SECONDS),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AlertsService.prototype, "handleCron", null);
exports.AlertsService = AlertsService = AlertsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(alert_entity_1.Alert)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        notifications_service_1.NotificationsService,
        market_service_1.MarketService])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map