import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RiskCalculation } from './entities/risk-calculation.entity';
import { User } from '../users/user.entity';

@Injectable()
export class RiskService {
    constructor(
        @InjectRepository(RiskCalculation)
        private riskRepository: Repository<RiskCalculation>,
    ) { }

    calculateRisk(data: any) {
        const { capital, riskPercent, entry, stop, take } = data;

        // Logique métier (identique au frontend précédent)
        const maxLoss = (capital * riskPercent) / 100;
        const riskPoints = Math.abs(entry - stop);
        const positionSize = maxLoss / riskPoints;
        const rewardPoints = Math.abs(take - entry);
        const potentialGain = positionSize * rewardPoints;
        const riskRewardRatio = rewardPoints / riskPoints;

        return {
            maxLoss,
            positionSize,
            potentialGain,
            riskRewardRatio,
            // On renvoie aussi les inputs pour la sauvegarde
            capital, riskPercent, entry, stop, take
        };
    }

    async saveCalculation(userId: number, data: any): Promise<RiskCalculation> {
        const calculation = this.riskRepository.create({
            capital: data.capital,
            riskPercent: data.riskPercent,
            entry: data.entry,
            stop: data.stop,
            take: data.take,
            maxLoss: data.maxLoss,
            positionSize: data.positionSize,
            potentialGain: data.potentialGain,
            riskRewardRatio: data.riskRewardRatio,
            userId
        });
        return this.riskRepository.save(calculation);
    }

    async getHistory(userId: number): Promise<RiskCalculation[]> {
        return this.riskRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 50 // Limite à 50 comme avant
        });
    }
}
