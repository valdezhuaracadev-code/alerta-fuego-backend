import {
    Body,
    Controller,
    Get,
    Post,
    UploadedFile,
    UseInterceptors,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
    Param,
    Query,
    Delete,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiConsumes,
    ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';   // ✅ IMPORT TYPE

import { FiresService } from './fires.service';
import { CreateFireReportDto } from './dto/create-fire-report.dto';
import { FireMapResponseDto } from './dto/fire-map-response.dto';

@ApiTags('fires')
@Controller('fires')
export class FiresController {
    constructor(private readonly firesService: FiresService) { }

    // ===========================
    // Reportar incendio
    // ===========================
    @Post()
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('image'))
    @ApiResponse({ status: 400, description: 'Datos inválidos' })
    async reportFire(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
                    new FileTypeValidator({ fileType: /(jpg|jpeg|png)$/ }),
                ],
                fileIsRequired: true,
            }),
        )
        image: Express.Multer.File,

        @Body() dto: CreateFireReportDto,
    ) {
        return this.firesService.createFire(dto, image);
    }

    // ===========================
    // Obtener todos los incendios activos
    // ===========================
    @Get('all')
    @ApiOperation({ summary: 'Obtener incendios activos para mostrar en el mapa' })
    @ApiResponse({
        status: 200,
        description: 'Lista de incendios activos',
        type: [FireMapResponseDto],
    })
    async getFiresForMap(): Promise<FireMapResponseDto[]> {
        const fires = await this.firesService.getFiresForMap();

        return fires.map(fire => ({
            id: fire.id,
            latitude: fire.latitude,
            longitude: fire.longitude,
            status: fire.status,
            type: fire.type,
            size: fire.size,
            image_url: fire.image_url,
            created_at: fire.created_at,
        }));
    }


    @Get(':id')
    @ApiOperation({ summary: 'Obtener detalles de un incendio específico' })
    @ApiResponse({
        status: 200,
        description: 'Detalles del incendio',
        type: FireMapResponseDto,
    })
    @ApiResponse({ status: 404, description: 'Incendio no encontrado' })
    async getFireById(@Param('id') id: string): Promise<FireMapResponseDto> {
        return this.firesService.getFireById(id);
    }

    @Get('nearby')
    @ApiOperation({ summary: 'Obtener incendios cercanos a una ubicación' })
    @ApiResponse({
        status: 200,
        description: 'Lista de incendios cercanos',
        type: [FireMapResponseDto],
    })
    async getFiresNearby(
        @Query('latitude') latitude: number,
        @Query('longitude') longitude: number,
        @Query('radius') radius: number = 5000,
    ): Promise<FireMapResponseDto[]> {
        return this.firesService.getFiresNearby(
            parseFloat(latitude as any),
            parseFloat(longitude as any),
            parseFloat(radius as any),
        );
    }

    @Delete(":id")
    @ApiOperation({ summary: 'Eliminar un reporte del incendio' })
    @ApiResponse({
        status: 200,
        description: 'Eliminar reporte del incendio',
    })
    @ApiResponse({ status: 404, description: 'Incendio no encontrado' })
    async delete(@Param('id') id: string): Promise<void> {
        return this.firesService.deleteFire(id);
    }
}