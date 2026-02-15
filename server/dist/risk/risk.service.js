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
exports.RiskService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const risk_calculation_entity_1 = require("./entities/risk-calculation.entity");
let RiskService = class RiskService {
    riskRepository;
    constructor(riskRepository) {
        this.riskRepository = riskRepository;
    }
    calculateRisk(data) {
        const { capital, riskPercent, entry, stop, take } = data;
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
            capital, riskPercent, entry, stop, take
        };
    }
    async saveCalculation(userId, data) {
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
    async getHistory(userId) {
        return this.riskRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: 50
        });
    }
};
exports.RiskService = RiskService;
exports.RiskService = RiskService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(risk_calculation_entity_1.RiskCalculation)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RiskService);
//# sourceMappingURL=risk.service.js.map