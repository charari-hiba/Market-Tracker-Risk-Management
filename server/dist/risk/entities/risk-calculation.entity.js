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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskCalculation = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/user.entity");
let RiskCalculation = class RiskCalculation {
    id;
    capital;
    riskPercent;
    entry;
    stop;
    take;
    maxLoss;
    positionSize;
    potentialGain;
    riskRewardRatio;
    createdAt;
    user;
    userId;
};
exports.RiskCalculation = RiskCalculation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "capital", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 5, scale: 2 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "riskPercent", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 5 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "entry", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 5 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "stop", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 5 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "take", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "maxLoss", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 5 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "positionSize", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "potentialGain", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 5, scale: 2 }),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "riskRewardRatio", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], RiskCalculation.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], RiskCalculation.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], RiskCalculation.prototype, "userId", void 0);
exports.RiskCalculation = RiskCalculation = __decorate([
    (0, typeorm_1.Entity)()
], RiskCalculation);
//# sourceMappingURL=risk-calculation.entity.js.map