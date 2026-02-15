import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketPrice } from './market.entity';
import { MarketService } from './market.service';
import { MarketController } from './market.controller';
import { MarketScheduler } from './market.scheduler';

@Module({
  imports: [TypeOrmModule.forFeature([MarketPrice])],
  providers: [MarketService, MarketScheduler],
  controllers: [MarketController],
  exports: [MarketService],
})
export class MarketModule {}
