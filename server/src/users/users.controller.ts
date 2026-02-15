import { Controller, Patch, Body, Param, Request, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) { }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    async updateProfile(@Param('id') id: string, @Body() body: any, @Request() req: any) {
        const userId = Number(id);
        const { name, phone } = body;
        return this.usersService.update(userId, req.user.id, { name, phone });
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id/password')
    async changePassword(@Param('id') id: string, @Body() body: any, @Request() req: any) {
        const userId = Number(id);
        const { currentPassword, newPassword } = body;
        return this.usersService.changePassword(userId, req.user.id, currentPassword, newPassword);
    }
}
