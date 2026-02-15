import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from '../users/dto/create-user.dto';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, pass: string): Promise<any>;
    login(user: any): Promise<{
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
