import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RiskService } from './risk.service';
import { RiskController } from './risk.controller';
import { RiskCalculation } from './entities/risk-calculation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RiskCalculation])],
  controllers: [RiskController],
  providers: [RiskService],
})
export class RiskModule { }
