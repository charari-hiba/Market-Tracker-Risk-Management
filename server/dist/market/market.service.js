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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const market_entity_1 = require("./market.entity");
let MarketService = class MarketService {
    marketPriceRepository;
    constructor(marketPriceRepository) {
        this.marketPriceRepository = marketPriceRepository;
    }
    async getPrices24h(asset) {
        const last24h = new Date();
        last24h.setHours(last24h.getHours() - 24);
        return this.marketPriceRepository.find({
            where: {
                asset,
                createdAt: (0, typeorm_2.MoreThan)(last24h),
            },
            order: {
                createdAt: 'ASC',
            },
        });
    }
    calculateRSI(prices, period = 14) {
        if (prices.length < period + 1)
            return 50;
        let gains = 0;
        let losses = 0;
        for (let i = prices.length - period; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) {
                gains += change;
            }
            else {
                losses += Math.abs(change);
            }
        }
        const avgGain = gains / period;
        const avgLoss = losses / period;
        if (avgLoss === 0)
            return 100;
        if (avgGain === 0)
            return 0;
        const rs = avgGain / avgLoss;
        const rsi = 100 - (100 / (1 + rs));
        return parseFloat(rsi.toFixed(2));
    }
    async getMarketStats(asset) {
        const prices24h = await this.getPrices24h(asset);
        if (prices24h.length === 0) {
            return {
                asset,
                currentPrice: null,
                minPrice: null,
                maxPrice: null,
                change24h: null,
                prices: [],
            };
        }
        const pricesArray = prices24h.map(p => parseFloat(p.price.toString()));
        const currentPrice = parseFloat(prices24h[prices24h.length - 1].price.toString());
        const minPrice = Math.min(...pricesArray);
        const maxPrice = Math.max(...pricesArray);
        const change24h = parseFloat(prices24h[prices24h.length - 1].change24h.toString());
        const rsi = this.calculateRSI(pricesArray);
        return {
            asset,
            currentPrice,
            minPrice,
            maxPrice,
            change24h,
            rsi,
            prices: prices24h,
        };
    }
    async recordPrice(asset, price, change24h, createdAt) {
        const marketPrice = this.marketPriceRepository.create({
            asset,
            price,
            change24h,
            createdAt: createdAt || new Date(),
        });
        return this.marketPriceRepository.save(marketPrice);
    }
};
exports.MarketService = MarketService;
exports.MarketService = MarketService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(market_entity_1.MarketPrice)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], MarketService);
//# sourceMappingURL=market.service.js.map