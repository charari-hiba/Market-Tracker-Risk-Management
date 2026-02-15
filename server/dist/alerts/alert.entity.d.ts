import { User } from '../users/user.entity';
export declare class Alert {
    id: number;
    asset: string;
    condition: string;
    target: number;
    price: number;
    triggered: boolean;
    active: boolean;
    user: User;
}
