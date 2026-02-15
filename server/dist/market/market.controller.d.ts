import { MarketService } from './market.service';
export declare class MarketController {
    private marketService;
    constructor(marketService: MarketService);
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
        prices: import("./market.entity").MarketPrice[];
    }>;
    getPrices24h(asset: string): Promise<import("./market.entity").MarketPrice[]>;
}
