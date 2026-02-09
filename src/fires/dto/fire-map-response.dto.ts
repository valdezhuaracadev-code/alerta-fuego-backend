import { ApiProperty } from '@nestjs/swagger';

export class FireMapResponseDto {
  @ApiProperty({ example: "f1" })
  id: string;

  @ApiProperty({ example: -12.0464 })
  latitude: number;

  @ApiProperty({ example: -77.0428 })
  longitude: number;

  @ApiProperty({ example: "active" })
  status: string;

  @ApiProperty({ example: "forestal" })
  type?: string;

  @ApiProperty({ example: "grande" })
  size?: string;

  @ApiProperty({ example: "https://cdn.tudominio.com/f1.jpg" })
  image_url: string;

  @ApiProperty()
  details?: string;

  @ApiProperty({ example: new Date().toISOString() })
  created_at: Date;
}