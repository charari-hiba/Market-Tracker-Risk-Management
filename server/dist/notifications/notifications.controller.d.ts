import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    getAll(req: any): Promise<import("./notification.entity").Notification[]>;
    getUnread(req: any): Promise<import("./notification.entity").Notification[]>;
    markRead(id: string, req: any): Promise<import("./notification.entity").Notification | null>;
}
