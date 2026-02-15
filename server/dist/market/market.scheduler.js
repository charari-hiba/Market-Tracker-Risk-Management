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
var MarketScheduler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketScheduler = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const market_service_1 = require("./market.service");
let MarketScheduler = MarketScheduler_1 = class MarketScheduler {
    marketService;
    logger = new common_1.Logger(MarketScheduler_1.name);
    constructor(marketService) {
        this.marketService = marketService;
    }
    async onApplicationBootstrap() {
        this.logger.log('[Market] Chargement des données historiques 24h...');
        await this.loadHistoricalData();
    }
    async handleCron() {
        await this.recordCurrentPrices();
    }
    async loadHistoricalData() {
        try {
            const directAssets = [
                { name: 'bitcoin', id: 'bitcoin' },
                { name: 'ethereum', id: 'ethereum' },
                { name: 'solana', id: 'solana' },
                { name: 'binance-coin', id: 'binancecoin' },
                { name: 'cardano', id: 'cardano' },
                { name: 'gold', id: 'tether-gold' },
                { name: 'silver', id: 'kinesis-silver' },
            ];
            for (const asset of directAssets) {
                const response = await fetch(`https://api.coingecko.com/api/v3/coins/${asset.id}/market_chart?vs_currency=usd&days=1`);
                const data = await response.json();
                if (data.prices && data.prices.length > 0) {
                    for (const [timestamp, price] of data.prices) {
                        await this.marketService.recordPrice(asset.name, price, 0, new Date(timestamp));
                    }
                    this.logger.log(`✅ ${asset.name.toUpperCase()}: ${data.prices.length} points (24h) [Direct]`);
                }
            }
            const forexAssets = ['eur', 'jpy', 'gbp', 'aud', 'cad', 'chf'];
            for (const currency of forexAssets) {
                const response = await fetch(`https://api.coingecko.com/api/v3/coins/tether/market_chart?vs_currency=${currency}&days=1`);
                const data = await response.json();
                if (data.prices && data.prices.length > 0) {
                    for (const [timestamp, usdtPriceInCurrency] of data.prices) {
                        const priceInUSD = usdtPriceInCurrency > 0 ? 1 / usdtPriceInCurrency : 0;
                        await this.marketService.recordPrice(currency, priceInUSD, 0, new Date(timestamp));
                    }
                    this.logger.log(`✅ ${currency.toUpperCase()}: ${data.prices.length} points (24h) [Inverted]`);
                }
            }
        }
        catch (error) {
            this.logger.error('[Market] Erreur chargement historique:', error.message);
        }
        await this.recordCurrentPrices();
    }
    async recordCurrentPrices() {
        try {
            const directIds = [
                'bitcoin', 'ethereum', 'solana', 'binancecoin', 'cardano', 'tether-gold', 'kinesis-silver'
            ];
            const idToName = {
                'bitcoin': 'bitcoin',
                'ethereum': 'ethereum',
                'solana': 'solana',
                'binancecoin': 'binance-coin',
                'cardano': 'cardano',
                'tether-gold': 'gold',
                'kinesis-silver': 'silver'
            };
            const responseDirect = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${directIds.join(',')}`);
            const dataDirect = await responseDirect.json();
            if (Array.isArray(dataDirect)) {
                for (const coin of dataDirect) {
                    const name = idToName[coin.id];
                    if (name) {
                        await this.marketService.recordPrice(name, coin.current_price, coin.price_change_percentage_24h || 0);
                        this.logger.log(`[Market] ${name.toUpperCase()}: ${coin.current_price}$`);
                    }
                }
            }
            const forexCurrencies = ['eur', 'jpy', 'gbp', 'aud', 'cad', 'chf'];
            const responseForex = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=${forexCurrencies.join(',')}&include_24hr_change=true`);
            const dataForex = await responseForex.json();
            if (dataForex.tether) {
                const tetherData = dataForex.tether;
                for (const currency of forexCurrencies) {
                    const usdtPrice = tetherData[currency];
                    const usdtChange = tetherData[`${currency}_24h_change`];
                    if (usdtPrice) {
                        const priceInUSD = 1 / usdtPrice;
                        const changeInverted = usdtChange ? -usdtChange : 0;
                        await this.marketService.recordPrice(currency, priceInUSD, changeInverted);
                        this.logger.log(`[Market] ${currency.toUpperCase()}: ${priceInUSD.toFixed(4)}$`);
                    }
                }
            }
        }
        catch (error) {
            this.logger.error('[Market] Erreur update prix:', error.message);
        }
    }
};
exports.MarketScheduler = MarketScheduler;
__decorate([
    (0, schedule_1.Cron)('*/10 * * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], MarketScheduler.prototype, "handleCron", null);
exports.MarketScheduler = MarketScheduler = MarketScheduler_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [market_service_1.MarketService])
], MarketScheduler);
//# sourceMappingURL=market.scheduler.js.map