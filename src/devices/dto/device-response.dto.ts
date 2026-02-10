import { ApiProperty } from '@nestjs/swagger';

export class DeviceResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid', required: false })
  userId?: string;

  @ApiProperty()
  fcmToken: string;

  @ApiProperty({ enum: ['android', 'ios', 'web'] })
  platform: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}
