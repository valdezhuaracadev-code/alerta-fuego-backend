import { Controller, Post, Body, Get, Delete, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { DeviceResponseDto } from './dto/device-response.dto';

@ApiTags('devices')
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar o actualizar token FCM de un dispositivo (upsert)' })
  @ApiResponse({ status: 201, description: 'Token guardado o actualizado', type: DeviceResponseDto })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiBody({ type: CreateDeviceDto })
  create(@Body() dto: CreateDeviceDto) {
    return this.devicesService.upsert(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los dispositivos registrados' })
  @ApiResponse({ status: 200, description: 'Lista de dispositivos', type: [DeviceResponseDto] })
  findAll() {
    return this.devicesService.findAll();
  }

  @Delete(':token')
  @ApiOperation({ summary: 'Eliminar dispositivo por token FCM' })
  @ApiResponse({ status: 200, description: 'Eliminado' })
  remove(@Param('token') token: string) {
    return this.devicesService.removeByToken(token);
  }
}
