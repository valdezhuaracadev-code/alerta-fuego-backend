import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID, IsNumber, IsString, IsOptional } from 'class-validator';
import { Expose, Type, Transform } from 'class-transformer';

export class CreateFireReportDto {
  @ApiProperty({
    description: 'ID único del reporte (UUID generado por el cliente)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsNotEmpty()
  @IsUUID('4')
  id: string;
  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  size: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  details?: string;

  @ApiProperty()
  @IsString()
  status: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ obj }) => obj.created_at ?? obj.createdAt ?? obj.createdAt)
  @Type(() => Date)
  createdAt?: Date | string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ obj }) => obj.fcm_token ?? obj.fcmToken ?? obj.fcmToken)
  @IsString()
  fcmToken?: string;
}