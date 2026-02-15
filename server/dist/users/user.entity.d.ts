import { Alert } from '../alerts/alert.entity';
import { Notification } from '../notifications/notification.entity';
import { RiskCalculation } from '../risk/entities/risk-calculation.entity';
export declare class User {
    id: number;
    name: string;
    email: string;
    password: string;
    phone: string;
    alerts: Alert[];
    notifications: Notification[];
    riskCalculations: RiskCalculation[];
}
