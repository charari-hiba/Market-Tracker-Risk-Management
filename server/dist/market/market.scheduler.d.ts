import { OnApplicationBootstrap } from '@nestjs/common';
import { MarketService } from './market.service';
export declare class MarketScheduler implements OnApplicationBootstrap {
    private marketService;
    private readonly logger;
    constructor(marketService: MarketService);
    onApplicationBootstrap(): Promise<void>;
    handleCron(): Promise<void>;
    private loadHistoricalData;
    private recordCurrentPrices;
}
