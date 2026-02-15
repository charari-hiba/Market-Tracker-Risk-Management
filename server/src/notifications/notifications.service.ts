import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async create(payload: Partial<Notification>) {
    const n = this.notificationsRepository.create(payload);
    return this.notificationsRepository.save(n);
  }

  async findAll(userId: number) {
    return this.notificationsRepository.find({ 
      where: { user: { id: userId } }, 
      order: { createdAt: 'DESC' } 
    });
  }

  async findUnread(userId: number) {
    return this.notificationsRepository.find({ 
      where: { read: false, user: { id: userId } }, 
      order: { createdAt: 'DESC' } 
    });
  }

  async markRead(id: number, userId: number) {
    const n = await this.notificationsRepository.findOne({
      where: { id, user: { id: userId } }
    });
    if (!n) return null;
    n.read = true;
    return this.notificationsRepository.save(n);
  }
}
