import { Module } from '@nestjs/common';
import { FiresController } from './fires.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FireEntity } from './entities/fire.entity';
import { FiresService } from './fires.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [TypeOrmModule.forFeature([FireEntity]),NotificationsModule],
    controllers: [FiresController],
    providers: [FiresService,CloudinaryService],
})
export class FiresModule { }