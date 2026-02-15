import { Controller, Get, Post, Body, Param, Delete, Patch, UseGuards, Request } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { CreateAlertDto } from './dto/create-alert.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
    constructor(private readonly alertsService: AlertsService) { }

    @Post()
    create(@Body() createAlertDto: CreateAlertDto, @Request() req: any) {
        return this.alertsService.create(createAlertDto, req.user.id);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.alertsService.findAll(req.user.id);
    }

    @Patch(':id/toggle')
    toggle(@Param('id') id: string, @Request() req: any) {
        return this.alertsService.toggle(+id, req.user.id);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Request() req: any) {
        await this.alertsService.remove(+id, req.user.id);
        return { success: true, message: 'Alert deleted successfully' };
    }
}
