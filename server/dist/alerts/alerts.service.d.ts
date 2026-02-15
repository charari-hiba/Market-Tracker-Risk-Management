import { Repository } from 'typeorm';
import { Alert } from './alert.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { MarketService } from '../market/market.service';
import { User } from '../users/user.entity';
export declare class AlertsService {
    private alertsRepository;
    private usersRepository;
    private notificationsService;
    private marketService;
    private readonly logger;
    constructor(alertsRepository: Repository<Alert>, usersRepository: Repository<User>, notificationsService: NotificationsService, marketService: MarketService);
    create(createAlertDto: CreateAlertDto, userId: number): Promise<Alert>;
    findAll(userId: number): Promise<Alert[]>;
    remove(id: number, userId: number): Promise<void>;
    toggle(id: number, userId: number): Promise<Alert | undefined>;
    handleCron(): Promise<void>;
}
