import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateFireReportDto {
  @ApiProperty({
    description: 'ID único del reporte (UUID generado por el cliente)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsNotEmpty()
  @IsUUID('4')
  id: string;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;

  @ApiProperty()
  type: string;

  @ApiProperty()
  size: string;

  @ApiProperty({ required: false })
  details?: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  created_at: number;
  
  @ApiProperty()
fcm_token: string;
}