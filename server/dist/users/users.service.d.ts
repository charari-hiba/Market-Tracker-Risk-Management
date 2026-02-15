import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
export declare class UsersService {
    private usersRepository;
    constructor(usersRepository: Repository<User>);
    findOne(email: string): Promise<User | null>;
    findById(id: number): Promise<User | null>;
    create(createUserDto: CreateUserDto): Promise<User>;
    update(userId: number, requestUserId: number, payload: Partial<User>): Promise<User>;
    changePassword(userId: number, requestUserId: number, currentPassword: string, newPassword: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
