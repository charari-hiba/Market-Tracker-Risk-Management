import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Alert } from '../alerts/alert.entity';
import { Notification } from '../notifications/notification.entity';
import { RiskCalculation } from '../risk/entities/risk-calculation.entity';


@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column()
    password: string;

    @Column({ nullable: true })
    phone: string;

    @OneToMany(() => Alert, (alert) => alert.user)
    alerts: Alert[];

    @OneToMany(() => Notification, (notification) => notification.user)
    notifications: Notification[];

    @OneToMany(() => RiskCalculation, (riskCalculation) => riskCalculation.user)
    riskCalculations: RiskCalculation[];

}
