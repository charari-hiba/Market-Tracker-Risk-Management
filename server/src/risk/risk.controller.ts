import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { RiskService } from './risk.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('risk')
@UseGuards(JwtAuthGuard)
export class RiskController {
    constructor(private readonly riskService: RiskService) { }

    @Post('calculate')
    async calculate(@Request() req: any, @Body() body: any) {
        try {
            const results = this.riskService.calculateRisk(body);
            // Sauvegarde automatique du calcul
            await this.riskService.saveCalculation(req.user.id, { ...body, ...results });
            return results;
        } catch (error) {
            console.error('Error in calculate:', error);
            throw error;
        }
    }

    @Get('history')
    getHistory(@Request() req: any) {
        return this.riskService.getHistory(req.user.id);
    }
}
