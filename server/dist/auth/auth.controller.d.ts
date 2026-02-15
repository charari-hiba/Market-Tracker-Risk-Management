import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(req: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            phone: any;
        };
    }>;
    register(createUserDto: CreateUserDto): Promise<{
        id: number;
        name: string;
        email: string;
        phone: string;
        alerts: import("../alerts/alert.entity").Alert[];
        notifications: import("../notifications/notification.entity").Notification[];
        riskCalculations: import("../risk/entities/risk-calculation.entity").RiskCalculation[];
    }>;
}
