import { Controller, Get, Patch, Param, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get()
  async getAll(@Request() req: any) {
    return this.notificationsService.findAll(req.user.id);
  }

  @Get('unread')
  async getUnread(@Request() req: any) {
    return this.notificationsService.findUnread(req.user.id);
  }

  @Patch(':id/read')
  async markRead(@Param('id') id: string, @Request() req: any) {
    return this.notificationsService.markRead(Number(id), req.user.id);
  }
}
