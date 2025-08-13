import { ApiProperty } from '@nestjs/swagger';

export class ImageTransformDto {
  @ApiProperty({
    description: 'Identificador de la transformación (T, M, R, L)',
    example: 'T',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'Ancho de la imagen transformada en píxeles',
    example: 100,
    type: Number,
  })
  width: number;

  @ApiProperty({
    description: 'Alto de la imagen transformada en píxeles',
    example: 100,
    type: Number,
  })
  height: number;
}

export class StorageFileDto {
  @ApiProperty({
    description: 'Nombre original del archivo',
    example: 'imagen.jpg',
    type: String,
  })
  originalname: string;

  @ApiProperty({
    description: 'Buffer del archivo',
    type: 'string',
    format: 'binary',
  })
  buffer: Buffer;

  @ApiProperty({
    description: 'Tipo MIME del archivo',
    example: 'image/jpeg',
    type: String,
  })
  mimetype: string;

  @ApiProperty({
    description: 'Nombre del archivo en el sistema',
    example: '123abc_imagen.jpg',
    type: String,
  })
  filename: string;
}

export class StorageResultDto {
  @ApiProperty({
    description: 'Nombre del archivo en el almacenamiento',
    example: '123abc_imagen.jpg',
    type: String,
  })
  filename: string;

  @ApiProperty({
    description: 'URL pública del archivo',
    example: '123abc_imagen.jpg',
    type: String,
  })
  publicUrl: string;

  @ApiProperty({
    description: 'URL base del almacenamiento',
    example: 'https://storage.googleapis.com/bucket-name',
    type: String,
  })
  baseUrl: string;

  @ApiProperty({
    description: 'Tamaño del archivo en bytes',
    example: 1024000,
    type: Number,
  })
  size: number;

  @ApiProperty({
    description: 'Transformaciones aplicadas a la imagen',
    example: { T: 'T_123abc_imagen.jpg', M: 'M_123abc_imagen.jpg' },
    type: 'object',
    additionalProperties: { type: 'string' },
  })
  transforms?: Record<string, string>;
}
