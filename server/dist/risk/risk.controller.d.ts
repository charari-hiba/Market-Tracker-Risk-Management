import { RiskService } from './risk.service';
export declare class RiskController {
    private readonly riskService;
    constructor(riskService: RiskService);
    calculate(req: any, body: any): Promise<{
        maxLoss: number;
        positionSize: number;
        potentialGain: number;
        riskRewardRatio: number;
        capital: any;
        riskPercent: any;
        entry: any;
        stop: any;
        take: any;
    }>;
    getHistory(req: any): Promise<import("./entities/risk-calculation.entity").RiskCalculation[]>;
}
