import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { MarketService } from './market.service';

@Injectable()
export class MarketScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(MarketScheduler.name);

  constructor(private marketService: MarketService) { }

  /**
   * Charge les données historiques 24h au démarrage
   */
  async onApplicationBootstrap() {
    this.logger.log('[Market] Chargement des données historiques 24h...');
    await this.loadHistoricalData();
  }

  /**
   * Enregistre les prix actuels toutes les 10 secondes
   */
  @Cron('*/10 * * * * *') // Chaque 10 secondes
  async handleCron() {
    await this.recordCurrentPrices();
  }

  /**
   * Récupère les données historiques 24h depuis CoinGecko (Crypto/Commodities) et Inverted Crypto (Forex)
   */
  private async loadHistoricalData() {
    try {
      // 1. Crypto & Commodities (Direct USD pairs)
      const directAssets = [
        { name: 'bitcoin', id: 'bitcoin' },
        { name: 'ethereum', id: 'ethereum' },
        { name: 'solana', id: 'solana' },
        { name: 'binance-coin', id: 'binancecoin' },
        { name: 'cardano', id: 'cardano' },
        { name: 'gold', id: 'tether-gold' },
        { name: 'silver', id: 'kinesis-silver' },
      ];

      for (const asset of directAssets) {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/${asset.id}/market_chart?vs_currency=usd&days=1`,
        );
        const data = await response.json();

        if (data.prices && data.prices.length > 0) {
          for (const [timestamp, price] of data.prices) {
            await this.marketService.recordPrice(asset.name, price, 0, new Date(timestamp));
          }
          this.logger.log(`✅ ${asset.name.toUpperCase()}: ${data.prices.length} points (24h) [Direct]`);
        }
      }

      // 2. Forex (Inverted Tether pairs: 1 USDT = X Currency -> 1 Currency = 1/X USD)
      const forexAssets = ['eur', 'jpy', 'gbp', 'aud', 'cad', 'chf'];

      for (const currency of forexAssets) {
        // Fetch USDT in terms of the target currency (e.g. USDT in EUR)
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/tether/market_chart?vs_currency=${currency}&days=1`
        );
        const data = await response.json();

        if (data.prices && data.prices.length > 0) {
          for (const [timestamp, usdtPriceInCurrency] of data.prices) {
            // If 1 USDT = 0.92 EUR, then 1 EUR = 1 / 0.92 USD (approx, assuming USDT=USD)
            // Avoid division by zero
            const priceInUSD = usdtPriceInCurrency > 0 ? 1 / usdtPriceInCurrency : 0;

            await this.marketService.recordPrice(
              currency, // stored as 'eur', 'jpy' etc.
              priceInUSD,
              0,
              new Date(timestamp)
            );
          }
          this.logger.log(`✅ ${currency.toUpperCase()}: ${data.prices.length} points (24h) [Inverted]`);
        }
      }

    } catch (error) {
      this.logger.error('[Market] Erreur chargement historique:', error.message);
    }

    // Refresh current
    await this.recordCurrentPrices();
  }

  /**
   * Récupère et enregistre les prix actuels
   */
  private async recordCurrentPrices() {
    try {
      // 1. Direct Assets
      const directIds = [
        'bitcoin', 'ethereum', 'solana', 'binancecoin', 'cardano', 'tether-gold', 'kinesis-silver'
      ];
      const idToName: Record<string, string> = {
        'bitcoin': 'bitcoin',
        'ethereum': 'ethereum',
        'solana': 'solana',
        'binancecoin': 'binance-coin',
        'cardano': 'cardano',
        'tether-gold': 'gold',
        'kinesis-silver': 'silver'
      };

      const responseDirect = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${directIds.join(',')}`
      );
      const dataDirect = await responseDirect.json();

      if (Array.isArray(dataDirect)) {
        for (const coin of dataDirect) {
          const name = idToName[coin.id];
          if (name) {
            await this.marketService.recordPrice(name, coin.current_price, coin.price_change_percentage_24h || 0);
            this.logger.log(`[Market] ${name.toUpperCase()}: ${coin.current_price}$`);
          }
        }
      }

      // 2. Forex Assets (Inverted)
      // use simple/price endpoint to get multiple vs_currencies
      const forexCurrencies = ['eur', 'jpy', 'gbp', 'aud', 'cad', 'chf'];
      const responseForex = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=${forexCurrencies.join(',')}&include_24hr_change=true`
      );
      const dataForex = await responseForex.json();

      if (dataForex.tether) {
        const tetherData = dataForex.tether;

        for (const currency of forexCurrencies) {
          const usdtPrice = tetherData[currency];
          const usdtChange = tetherData[`${currency}_24h_change`];

          if (usdtPrice) {
            const priceInUSD = 1 / usdtPrice;
            // Approx change inversion: if denominator grows by X%, result shrinks by approx X%
            const changeInverted = usdtChange ? -usdtChange : 0;

            await this.marketService.recordPrice(currency, priceInUSD, changeInverted);
            this.logger.log(`[Market] ${currency.toUpperCase()}: ${priceInUSD.toFixed(4)}$`);
          }
        }
      }

    } catch (error) {
      this.logger.error('[Market] Erreur update prix:', error.message);
    }
  }
}
