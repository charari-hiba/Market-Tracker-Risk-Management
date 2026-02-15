import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
export declare class NotificationsService {
    private notificationsRepository;
    constructor(notificationsRepository: Repository<Notification>);
    create(payload: Partial<Notification>): Promise<Notification>;
    findAll(userId: number): Promise<Notification[]>;
    findUnread(userId: number): Promise<Notification[]>;
    markRead(id: number, userId: number): Promise<Notification | null>;
}
