import { AlertsService } from './alerts.service';
import { CreateAlertDto } from './dto/create-alert.dto';
export declare class AlertsController {
    private readonly alertsService;
    constructor(alertsService: AlertsService);
    create(createAlertDto: CreateAlertDto, req: any): Promise<import("./alert.entity").Alert>;
    findAll(req: any): Promise<import("./alert.entity").Alert[]>;
    toggle(id: string, req: any): Promise<import("./alert.entity").Alert | undefined>;
    remove(id: string, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
