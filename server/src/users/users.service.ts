import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) { }

    async findOne(email: string): Promise<User | null> {
        return this.usersRepository.findOneBy({ email });
    }

    async findById(id: number): Promise<User | null> {
        return this.usersRepository.findOneBy({ id });
    }

    async create(createUserDto: CreateUserDto): Promise<User> {
        const user = this.usersRepository.create(createUserDto);
        return this.usersRepository.save(user);
    }

    async update(userId: number, requestUserId: number, payload: Partial<User>) {
        // Validation: l'utilisateur ne peut modifier que son propre profil
        if (userId !== requestUserId) {
            throw new UnauthorizedException('Vous ne pouvez modifier que votre propre profil');
        }

        const user = await this.findById(userId);
        if (!user) {
            throw new BadRequestException('Utilisateur non trouvé');
        }

        if (payload.name !== undefined) user.name = payload.name;
        if (payload.phone !== undefined) user.phone = payload.phone;
        return this.usersRepository.save(user);
    }

    async changePassword(userId: number, requestUserId: number, currentPassword: string, newPassword: string) {
        // Validation: l'utilisateur ne peut changer que son propre mot de passe
        if (userId !== requestUserId) {
            throw new UnauthorizedException('Vous ne pouvez modifier que votre propre mot de passe');
        }

        const user = await this.findById(userId);
        if (!user) {
            throw new BadRequestException('Utilisateur non trouvé');
        }

        const ok = await bcrypt.compare(currentPassword, user.password);
        if (!ok) {
            throw new BadRequestException('Le mot de passe actuel est incorrect');
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        user.password = hashed;
        await this.usersRepository.save(user);
        return { success: true, message: 'Mot de passe modifié avec succès' };
    }
}
