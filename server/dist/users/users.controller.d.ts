import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    updateProfile(id: string, body: any, req: any): Promise<import("./user.entity").User>;
    changePassword(id: string, body: any, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
