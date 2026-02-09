import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import type { Express } from 'express';

@Injectable()
export class CloudinaryService {
  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    // 🔍 DEBUG - Verifica que las variables estén cargadas
    console.log('🔑 Cloudinary Config:');
    console.log('  cloud_name:', cloudName);
    console.log('  api_key:', apiKey);
    console.log('  api_secret:', apiSecret ? '***' + apiSecret.slice(-4) : 'NO CARGADO');

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error('❌ Cloudinary credentials are missing in .env file');
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    console.log('✅ Cloudinary configured successfully');
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Archivo de imagen no válido');
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Formato de imagen no soportado. Use JPG, PNG o WebP',
      );
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('La imagen no debe superar los 5MB');
    }

    try {
      console.log('📤 Subiendo imagen a Cloudinary...');
      console.log('  Tamaño:', (file.size / 1024).toFixed(2), 'KB');
      console.log('  Tipo:', file.mimetype);

      const base64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

      const uploadResult: UploadApiResponse = await cloudinary.uploader.upload(
        base64,
        {
          folder: 'fires',
          public_id: `fire-${Date.now()}`,
          resource_type: 'image',
          transformation: [
            { width: 1200, height: 1200, crop: 'limit' },
            { quality: 'auto' },
            { fetch_format: 'auto' },
          ],
        },
      );

      console.log('✅ Imagen subida exitosamente');
      console.log('  URL:', uploadResult.secure_url);

      return uploadResult.secure_url;
    } catch (error) {
      console.error('❌ Error detallado de Cloudinary:');
      console.error(error);
      
      // Mostrar más detalles del error
      if (error.http_code === 403) {
        throw new InternalServerErrorException(
          'Error de autenticación con Cloudinary. Verifica las credenciales.',
        );
      }

      throw new InternalServerErrorException(
        `Error al subir la imagen: ${error.message}`,
      );
    }
  }

  getPublicIdFromUrl(url: string): string | null {
    try {
      const regex = /\/v\d+\/(.+)\.\w+$/;
      const match = url.match(regex);
      return match ? match[1] : null;
    } catch (error) {
      console.error('Error al extraer public_id:', error);
      return null;
    }
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      console.log('🗑️ Imagen eliminada:', result);
    } catch (error) {
      console.error('❌ Error al eliminar imagen:', error);
    }
  }
}