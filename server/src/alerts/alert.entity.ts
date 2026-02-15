import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  asset: string;

  @Column()
  condition: string; // 'above' | 'below'

  @Column('decimal', { precision: 10, scale: 2 })
  target: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  price: number;

  @Column({ default: false })
  triggered: boolean;

  @Column({ default: true })
  active: boolean;

  @ManyToOne(() => User, (user) => user.alerts)
  user: User;
}
