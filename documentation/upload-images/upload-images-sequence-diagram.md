# Diagrama de Secuencia: Carga de Imágenes

Este diagrama muestra el flujo de interacción entre el cliente, el controlador, el servicio y los componentes externos durante el proceso de carga de imágenes.

## Parámetros de Entrada

- **Request**: Solicitud HTTP POST con contenido multipart/form-data
- **Campo de archivos**: `images` (configurado en UPLOAD_CONFIG.FIELD_NAME)
- **Límite de archivos**: 10 archivos (configurado en UPLOAD_CONFIG.MAX_FILES)
- **Tamaño máximo**: 50MB por archivo (configurado en UPLOAD_CONFIG.MAX_MEGA_BYTES)
- **Tipos MIME permitidos**: image/jpeg, image/png, image/gif, image/webp, image/svg+xml, image/bmp, image/tiff

## Parámetros de Salida

Array de objetos con la siguiente estructura:

```typescript
UploadImagesOutputDto {
  id: number;           // ID en la base de datos
  name: string;         // Nombre del archivo
  size: number;         // Tamaño en bytes
  uid: string;          // UUID único generado
  original: string;     // URL de la imagen original
  thumb: string;        // URL de la miniatura (100x100)
  medium: string;       // URL de la versión mediana (600x600)
  regular: string;      // URL de la versión regular (1000x1000)
  large: string;        // URL de la versión grande (1600x1600)
  createdAt: Date;      // Fecha de creación
  updatedAt: Date;      // Fecha de actualización
}
```

## Diagrama de Secuencia

```mermaid
sequenceDiagram
    participant Cliente
    participant UploadImagesController
    participant FastifyFileHandlerInterceptor
    participant UploadImagesService
    participant GcpStorageService
    participant ImageCustomRepository
    participant GCP as Google Cloud Storage
    participant DB as Base de Datos

    Cliente->>UploadImagesController: POST /v1/upload-images
    Note over Cliente,UploadImagesController: Envía archivos como multipart/form-data

    UploadImagesController->>FastifyFileHandlerInterceptor: intercept()
    FastifyFileHandlerInterceptor->>FastifyFileHandlerInterceptor: Validar request multipart
    FastifyFileHandlerInterceptor->>FastifyFileHandlerInterceptor: Procesar archivos
    Note over FastifyFileHandlerInterceptor: Valida tipo MIME, tamaño y cantidad de archivos
    FastifyFileHandlerInterceptor-->>UploadImagesController: Archivos procesados

    UploadImagesController->>UploadImagesController: Verificar si hay archivos
    Note over UploadImagesController: Lanza BadRequestException si no hay archivos

    UploadImagesController->>UploadImagesService: uploadToGCP(files)
    UploadImagesService->>UploadImagesService: mapToStorageFiles(files)
    Note over UploadImagesService: Convierte Express.Multer.File[] a StorageFile[]

    UploadImagesService->>GcpStorageService: uploadFiles(storageFiles)
    GcpStorageService->>GcpStorageService: Generar nombres únicos
    GcpStorageService->>GcpStorageService: Crear transformaciones (T,M,R,L)
    Note over GcpStorageService: Crea versiones de diferentes tamaños con Sharp

    GcpStorageService->>GCP: Subir archivos originales y transformaciones
    GCP-->>GcpStorageService: URLs públicas

    GcpStorageService-->>UploadImagesService: StorageResult[]

    loop Para cada archivo subido
        UploadImagesService->>UploadImagesService: Generar UUID
        UploadImagesService->>ImageCustomRepository: create(imageData)
        ImageCustomRepository->>DB: INSERT INTO image
        DB-->>ImageCustomRepository: Registro creado
        ImageCustomRepository-->>UploadImagesService: Image
        UploadImagesService->>UploadImagesService: mapToOutputDto(record, file, transformers)
    end

    UploadImagesService-->>UploadImagesController: UploadImagesOutputDto[]
    UploadImagesController-->>Cliente: JSON Response
    Note over Cliente,UploadImagesController: Array de objetos UploadImagesOutputDto
```

## Descripción del Flujo

1. El cliente envía una solicitud POST a `/v1/upload-images` con archivos de imagen en formato multipart/form-data.

2. El `FastifyFileHandlerInterceptor` intercepta la solicitud, valida que sea multipart, procesa los archivos y verifica que cumplan con las restricciones (tipo MIME, tamaño, cantidad).

3. El controlador `UploadImagesController` verifica que se hayan proporcionado imágenes y llama al servicio `UploadImagesService.uploadToGCP()`.

4. El servicio mapea los archivos al formato requerido y llama a `GcpStorageService.uploadFiles()`.

5. `GcpStorageService` genera nombres únicos para los archivos, crea transformaciones de diferentes tamaños (thumb, medium, regular, large) usando Sharp, y sube todos los archivos a Google Cloud Storage.

6. Para cada archivo subido, el servicio genera un UUID, crea un registro en la base de datos a través de `ImageCustomRepository`, y mapea el resultado al DTO de salida.

7. El controlador devuelve al cliente un array de objetos `UploadImagesOutputDto` con toda la información de las imágenes subidas, incluyendo las URLs para acceder a ellas.