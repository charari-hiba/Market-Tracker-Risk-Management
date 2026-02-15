import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('market_prices')
export class MarketPrice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  asset: string; // bitcoin, ethereum, solana, etc.

  @Column('decimal', { precision: 20, scale: 8 })
  price: number;

  @Column('decimal', { precision: 5, scale: 2 })
  change24h: number; // Pourcentage de changement en 24h

  @CreateDateColumn()
  createdAt: Date;
}
