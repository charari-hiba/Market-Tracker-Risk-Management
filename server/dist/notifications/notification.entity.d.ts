import { User } from '../users/user.entity';
export declare class Notification {
    id: number;
    message: string;
    asset: string;
    price: number;
    condition: string;
    target: number;
    read: boolean;
    createdAt: Date;
    user: User;
}
