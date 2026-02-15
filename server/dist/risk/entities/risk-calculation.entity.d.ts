import { User } from '../../users/user.entity';
export declare class RiskCalculation {
    id: number;
    capital: number;
    riskPercent: number;
    entry: number;
    stop: number;
    take: number;
    maxLoss: number;
    positionSize: number;
    potentialGain: number;
    riskRewardRatio: number;
    createdAt: Date;
    user: User;
    userId: number;
}
