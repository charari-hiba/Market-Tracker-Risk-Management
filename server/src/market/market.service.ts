import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { MarketPrice } from './market.entity';

@Injectable()
export class MarketService {
  constructor(
    @InjectRepository(MarketPrice)
    private marketPriceRepository: Repository<MarketPrice>,
  ) {}

  /**
   * Récupère les prix d'une cryptomonnaie pendant les dernières 24h
   */
  async getPrices24h(asset: string) {
    const last24h = new Date();
    last24h.setHours(last24h.getHours() - 24);

    return this.marketPriceRepository.find({
      where: {
        asset,
        createdAt: MoreThan(last24h),
      },
      order: {
        createdAt: 'ASC',
      },
    });
  }

  /**
   * Calcule le RSI (Relative Strength Index) avec période 14
   */
  private calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50; // Retourne 50 (neutre) si pas assez de données

    let gains = 0;
    let losses = 0;

    for (let i = prices.length - period; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      if (change > 0) {
        gains += change;
      } else {
        losses += Math.abs(change);
      }
    }

    const avgGain = gains / period;
    const avgLoss = losses / period;

    if (avgLoss === 0) return 100;
    if (avgGain === 0) return 0;

    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));
    return parseFloat(rsi.toFixed(2));
  }

  /**
   * Récupère les stats (current, min, max, RSI) pour une crypto
   */
  async getMarketStats(asset: string) {
    const prices24h = await this.getPrices24h(asset);

    if (prices24h.length === 0) {
      return {
        asset,
        currentPrice: null,
        minPrice: null,
        maxPrice: null,
        change24h: null,
        prices: [],
      };
    }

    const pricesArray = prices24h.map(p => parseFloat(p.price.toString()));
    const currentPrice = parseFloat(prices24h[prices24h.length - 1].price.toString());
    const minPrice = Math.min(...pricesArray);
    const maxPrice = Math.max(...pricesArray);
    const change24h = parseFloat(prices24h[prices24h.length - 1].change24h.toString());
    const rsi = this.calculateRSI(pricesArray);

    return {
      asset,
      currentPrice,
      minPrice,
      maxPrice,
      change24h,
      rsi,
      prices: prices24h,
    };
  }

  /**
   * Enregistre un nouveau prix (appelé périodiquement via une tâche schedulée)
   */
  async recordPrice(asset: string, price: number, change24h: number, createdAt?: Date) {
    const marketPrice = this.marketPriceRepository.create({
      asset,
      price,
      change24h,
      createdAt: createdAt || new Date(),
    });

    return this.marketPriceRepository.save(marketPrice);
  }
}
