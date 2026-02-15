import { Repository } from 'typeorm';
import { RiskCalculation } from './entities/risk-calculation.entity';
export declare class RiskService {
    private riskRepository;
    constructor(riskRepository: Repository<RiskCalculation>);
    calculateRisk(data: any): {
        maxLoss: number;
        positionSize: number;
        potentialGain: number;
        riskRewardRatio: number;
        capital: any;
        riskPercent: any;
        entry: any;
        stop: any;
        take: any;
    };
    saveCalculation(userId: number, data: any): Promise<RiskCalculation>;
    getHistory(userId: number): Promise<RiskCalculation[]>;
}
