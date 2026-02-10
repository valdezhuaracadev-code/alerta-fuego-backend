import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FireEntity } from './entities/fire.entity';
import * as fs from 'fs';
import { CreateFireReportDto } from './dto/create-fire-report.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { FireMapResponseDto } from './dto/fire-map-response.dto';
import { FirebaseService } from 'src/notifications/firebase.service';
import { DeviceEntity } from 'src/devices/entities/device.entity';
import { DevicesService } from 'src/devices/devices.service';

@Injectable()
export class FiresService {
  constructor(
    @InjectRepository(FireEntity)
    private readonly fireRepository: Repository<FireEntity>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly firebaseService: FirebaseService,
    private readonly devicesService: DevicesService,
  ) { }

  async createFire(
    dto: CreateFireReportDto,
    image: Express.Multer.File,
  ) {
    // ===== SUBIR IMAGEN A CLOUDINARY =====
    const imageUrl = await this.cloudinaryService.uploadImage(image);

    // ===== GUARDAR SOLO METADATA EN POSTGRES =====
    const geometry = `POINT(${dto.longitude} ${dto.latitude})`;

    await this.fireRepository
      .createQueryBuilder()
      .insert()
      .into(FireEntity)
      .values({
        id: dto.id,
        geometry: () => `ST_GeogFromText('SRID=4326;${geometry}')`,
        type: dto.type,
        size: dto.size,
        details: dto.details,
        imageUrl,
        status: 'active',
      })
      .execute();

    const fire = await this.fireRepository.findOne({
      where: { id: dto.id }
    });
    const devices = await this.devicesService.findAll();
    
    // Enviar notificaciones en paralelo sin bloquear el reporte
    if (devices.length > 0) {
      const notificationPromises = devices.map(device =>
        this.firebaseService.sendFireAlert(
          device.fcmToken,
          {
            fireId: dto.id,
            latitude: dto.latitude.toString(),
            longitude: dto.longitude.toString(),
            type: dto.type,
            size: dto.size,
          }
        )
      );
      
      // Ejecutar todas en paralelo y capturar resultados
      const results = await Promise.allSettled(notificationPromises);
      
      // Filtrar tokens inválidos y eliminarlos
      const invalidTokens = results
        .filter((r) => r.status === 'fulfilled' && r.value?.isInvalid)
        .map((r) => (r as PromiseFulfilledResult<any>).value.token);
      
      if (invalidTokens.length > 0) {
        console.warn(`[FiresService] Eliminando ${invalidTokens.length} tokens inválidos`);
        for (const token of invalidTokens) {
          await this.devicesService.removeByToken(token);
        }
      }
      
      // Registrar resultados para debugging
      const failed = results.filter((r) => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value?.success));
      if (failed.length > 0) {
        console.warn(`[FiresService] ${failed.length} notificaciones fallaron al enviar durante reporte ${dto.id}`);
      }
    }
    
    return {
      id: fire!.id,
      status: fire!.status,
      image_url: fire!.imageUrl,
    };
  }


  async getFiresForMap(): Promise<FireMapResponseDto[]> {
    const fires = await this.fireRepository
      .createQueryBuilder('fire')
      .select([
        'fire.id as id',
        'fire.imageUrl as image_url',
        'fire.type as type',
        'fire.size as size',
        'fire.details as details',
        'fire.status as status',
        'fire.createdAt as created_at',
      ])
      .addSelect('ST_Y(fire.geometry::geometry)', 'latitude')
      .addSelect('ST_X(fire.geometry::geometry)', 'longitude')
      .orderBy('fire.createdAt', 'DESC')
      .getRawMany();

    return fires.map(fire => ({
      id: fire.id,
      latitude: parseFloat(fire.latitude),
      longitude: parseFloat(fire.longitude),
      image_url: fire.image_url,
      type: fire.type,
      size: fire.size,
      details: fire.details,
      status: fire.status,
      created_at: new Date(fire.created_at),
    }));
  }

  async getFireById(id: string): Promise<FireMapResponseDto> {
    const fire = await this.fireRepository
      .createQueryBuilder('fire')
      .select([
        'fire.id as id',
        'fire.imageUrl as image_url',
        'fire.type as type',
        'fire.size as size',
        'fire.details as details',
        'fire.status as status',
        'fire.createdAt as created_at',
        'ST_Y(fire.geometry::geometry) as latitude',
        'ST_X(fire.geometry::geometry) as longitude',
      ])
      .where('fire.id = :id', { id })
      .getRawOne();

    if (!fire) {
      throw new NotFoundException(`Incendio con ID ${id} no encontrado`);
    }

    return {
      id: fire.id,
      latitude: parseFloat(fire.latitude),
      longitude: parseFloat(fire.longitude),
      image_url: fire.image_url,
      type: fire.type,
      size: fire.size,
      details: fire.details,
      status: fire.status,
      created_at: new Date(fire.created_at),
    };
  }

  async getFiresNearby(
    latitude: number,
    longitude: number,
    radiusMeters: number = 5000,
  ): Promise<FireMapResponseDto[]> {
    const point = `POINT(${longitude} ${latitude})`;

    const fires = await this.fireRepository
      .createQueryBuilder('fire')
      .select([
        'fire.id',
        'fire.image_url',
        'fire.status',
        'fire.created_at',
        'ST_Y(fire.location::geometry) as latitude',
        'ST_X(fire.location::geometry) as longitude',
      ])
      .andWhere(
        `ST_DWithin(fire.location, ST_GeogFromText('${point}'), :radius)`,
        { radius: radiusMeters }
      )
      .orderBy('distance', 'ASC')
      .getRawMany();

    return fires.map(fire => ({
      id: fire.fire_id,
      latitude: parseFloat(fire.latitude),
      longitude: parseFloat(fire.longitude),
      image_url: fire.image_url,
      status: fire.status,
      created_at: new Date(fire.createdAt),
      type: '',
      size: ''
    }));
  }

  async deleteFire(id: string): Promise<void> {
    const fire = await this.fireRepository.findOne({
      where: { id }
    });

    if (!fire) {
      throw new NotFoundException(`Incendio con ID ${id} no encontrado`);
    }

    const publicId = this.cloudinaryService.getPublicIdFromUrl(fire.imageUrl);
    if (publicId) {
      await this.cloudinaryService.deleteImage(publicId);
    }
    await this.fireRepository.remove(fire);
  }
}