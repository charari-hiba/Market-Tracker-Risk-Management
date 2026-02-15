import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { MarketService } from './market.service';

@Controller('market')
export class MarketController {
  constructor(private marketService: MarketService) {}

  /**
   * GET /market/stats?asset=bitcoin
   * Retourne les stats 24h (current, min, max, historique)
   */
  @Get('stats')
  async getMarketStats(@Query('asset') asset: string) {
    if (!asset) {
      throw new BadRequestException('Asset parameter is required');
    }
    return this.marketService.getMarketStats(asset);
  }

  /**
   * GET /market/prices?asset=bitcoin
   * Retourne l'historique des prix des 24h
   */
  @Get('prices')
  async getPrices24h(@Query('asset') asset: string) {
    if (!asset) {
      throw new BadRequestException('Asset parameter is required');
    }
    return this.marketService.getPrices24h(asset);
  }
}
