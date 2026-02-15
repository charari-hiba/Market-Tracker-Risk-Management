import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  message: string;

  @Column({ nullable: true })
  asset: string;

  @Column('decimal', { precision: 20, scale: 8, nullable: true })
  price: number;

  @Column({ nullable: true })
  condition: string;

  @Column('decimal', { precision: 20, scale: 8, nullable: true })
  target: number;

  @Column({ default: false })
  read: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.notifications)
  user: User;
}
