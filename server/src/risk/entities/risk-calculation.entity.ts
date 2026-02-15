import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '../../users/user.entity';

@Entity()
export class RiskCalculation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column('decimal', { precision: 10, scale: 2 })
    capital: number;

    @Column('decimal', { precision: 5, scale: 2 })
    riskPercent: number;

    @Column('decimal', { precision: 10, scale: 5 })
    entry: number;

    @Column('decimal', { precision: 10, scale: 5 })
    stop: number;

    @Column('decimal', { precision: 10, scale: 5 })
    take: number;

    @Column('decimal', { precision: 10, scale: 2 })
    maxLoss: number;

    @Column('decimal', { precision: 10, scale: 5 })
    positionSize: number;

    @Column('decimal', { precision: 10, scale: 2 })
    potentialGain: number;

    @Column('decimal', { precision: 5, scale: 2 })
    riskRewardRatio: number;

    @CreateDateColumn()
    createdAt: Date;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    userId: number;
}
