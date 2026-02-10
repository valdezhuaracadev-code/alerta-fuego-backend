import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceEntity } from './entities/device.entity';
import { CreateDeviceDto } from './dto/create-device.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(DeviceEntity)
    private readonly devicesRepository: Repository<DeviceEntity>,
  ) {}

  async upsert(dto: CreateDeviceDto) {
    const { fcmToken, userId, platform } = dto;
    let device = await this.devicesRepository.findOne({ where: { fcmToken } });
    if (device) {
      device.userId = userId ?? device.userId;
      device.platform = platform ?? device.platform;
      return this.devicesRepository.save(device);
    }

    const created = this.devicesRepository.create({ fcmToken, userId, platform });
    return this.devicesRepository.save(created);
  }

  findAll() {
    return this.devicesRepository.find();
  }

  removeByToken(token: string) {
    return this.devicesRepository.delete({ fcmToken: token });
  }
}
