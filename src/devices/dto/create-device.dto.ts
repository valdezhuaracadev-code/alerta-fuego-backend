import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsString, IsNotEmpty, IsIn } from 'class-validator';

export class CreateDeviceDto {
  @IsOptional()
  @IsUUID()
  @ApiProperty()
  userId?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  fcmToken: string;

  @IsString()
  @IsIn(['android', 'ios', 'web'])
  @ApiProperty()
  platform: 'android' | 'ios' | 'web' | string;
}
