import { Repository } from 'typeorm';
import { MarketPrice } from './market.entity';
export declare class MarketService {
    private marketPriceRepository;
    constructor(marketPriceRepository: Repository<MarketPrice>);
    getPrices24h(asset: string): Promise<MarketPrice[]>;
    private calculateRSI;
    getMarketStats(asset: string): Promise<{
        asset: string;
        currentPrice: null;
        minPrice: null;
        maxPrice: null;
        change24h: null;
        prices: never[];
        rsi?: undefined;
    } | {
        asset: string;
        currentPrice: number;
        minPrice: number;
        maxPrice: number;
        change24h: number;
        rsi: number;
        prices: MarketPrice[];
    }>;
    recordPrice(asset: string, price: number, change24h: number, createdAt?: Date): Promise<MarketPrice>;
}
