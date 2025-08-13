import { Injectable, OnModuleInit } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import sharp from 'sharp';
import throat from 'throat';
import {
  IStorageService,
  StorageFile,
  StorageResult,
  ImageTransform,
} from './domain/storage.interface';
import { AppConfigService } from '../../shared/app-config/app.config.service';
import { ChiperLogger } from '../../shared/logger';
import { ErrorNameEnum } from '../../shared/enums/logs.enum';

@Injectable()
export class GcpStorageService implements IStorageService, OnModuleInit {
  private readonly logger: ChiperLogger;
  private readonly projectId: string;
  private readonly keyFilename: string;
  private readonly bucketName: string;
  private storage!: Storage;
  private readonly baseUrl: string;
  private readonly transforms: ImageTransform[] = [
    { id: 'T', width: 100, height: 100 }, // Thumb
    { id: 'M', width: 600, height: 600 }, // Medium
    { id: 'R', width: 1000, height: 1000 }, // Regular
    { id: 'L', width: 1600, height: 1600 }, // Large
  ];

  constructor(private readonly configService: AppConfigService) {
    this.logger = new ChiperLogger(GcpStorageService.name);

    this.projectId = this.configService.config.gcp.projectId!;
    this.keyFilename = this.configService.config.gcp.keyFilename!;
    this.bucketName = this.configService.config.gcp.bucketName!;
    this.baseUrl = `https://storage.googleapis.com/${this.bucketName}`;

    if (!this.projectId || !this.keyFilename || !this.bucketName) {
      throw new Error('GCP configuration is incomplete');
    }
  }

  private generateUniqueFilename(originalFilename: string): string {
    const timestamp = Date.now().toString().slice(-6); // Últimos 6 dígitos del timestamp
    const randomString = Math.random().toString(36).substring(2, 5); // 3 caracteres aleatorios
    const extension = originalFilename.split('.').pop() || '';
    const nameWithoutExtension = originalFilename.split('.').slice(0, -1).join('.');

    return `${timestamp}${randomString}_${nameWithoutExtension}.${extension}`;
  }

  private getRelativePath(fullUrl: string): string {
    return fullUrl.replace(this.baseUrl + '/', '');
  }

  async onModuleInit() {
    this.storage = new Storage({
      projectId: this.projectId,
      keyFilename: this.keyFilename,
    });

    try {
      // Verify bucket exists
      const [exists] = await this.storage.bucket(this.bucketName).exists();
      if (!exists) {
        throw new Error(`Bucket ${this.bucketName} does not exist`);
      }
    } catch (error) {
      this.logger.error({
        functionName: this.onModuleInit.name,
        message: 'Error initializing GCP Storage',
        errorName: error.name,
        stack: error.stack!,
        data: {},
      });
      throw error;
    }
  }

  private getYearMonthPath(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}/${month}`;
  }

  private getFilePathWithYearMonth(filename: string): string {
    const yearMonthPath = this.getYearMonthPath();
    return `${yearMonthPath}/${filename}`;
  }

  private async ensureDirectoryExists(yearMonthPath: string): Promise<void> {
    const bucket = this.storage.bucket(this.bucketName);
    const keepFile = bucket.file(`${yearMonthPath}/.keep`);

    try {
      const [exists] = await keepFile.exists();
      if (!exists) {
        await keepFile.save('');
      }
    } catch (error) {
      this.logger.error({
        functionName: this.ensureDirectoryExists.name,
        message: 'Error ensuring directory exists',
        data: { yearMonthPath },
        errorName: error.name,
        stack: error.stack!,
      });
      throw error;
    }
  }

  private formatPublicUrl(url: string): string {
    return url.replace(/%2F/g, '/');
  }

  private async transformAndUpload(
    file: StorageFile,
    transform: ImageTransform,
  ): Promise<{ publicUrl: string; filename: string }> {
    const logData: any = {
      filename: file.filename,
      transform: transform.id,
      fileSize: file.buffer?.length || 0,
      mimeType: file.mimetype,
    };

    try {
      this.logger.info({
        functionName: this.transformAndUpload.name,
        message: 'Starting image transformation',
        data: logData,
      });

      // Configuración de Sharp con opciones de seguridad
      const transformer = sharp(file.buffer, {
        failOnError: false, // Intenta procesar imágenes incluso si tienen errores menores
        limitInputPixels: 50000000, // Limita el tamaño máximo de la imagen para evitar ataques DoS
        sequentialRead: true, // Añadir esta opción para reducir el uso de memoria
      });

      // Agregar información sobre la imagen
      try {
        const metadata = await transformer.metadata();
        logData.imageInfo = {
          width: metadata.width,
          height: metadata.height,
          format: metadata.format,
          space: metadata.space,
          channels: metadata.channels,
          depth: metadata.depth,
          density: metadata.density,
          isProgressive: metadata.isProgressive,
        };

        this.logger.info({
          functionName: this.transformAndUpload.name,
          message: 'Image metadata retrieved',
          data: logData,
        });
      } catch (metadataError) {
        this.logger.error({
          functionName: this.transformAndUpload.name,
          message: 'Failed to get image metadata, but continuing with transformation',
          data: { ...logData, error: metadataError.message },
          errorName: metadataError.name,
          stack: metadataError.stack!,
        });
      }

      // Realizar la transformación
      const transformedBuffer = await transformer
        .resize(transform.width, transform.height, {
          fit: 'inside',
          withoutEnlargement: false, // permitir agrandar imágenes
        })
        .toBuffer()
        .catch((sharpError) => {
          this.logger.error({
            functionName: this.transformAndUpload.name,
            message: 'Sharp transformation error',
            data: logData,
            errorName: sharpError.name,
            stack: sharpError.stack!,
          });
          throw new Error(`Error transforming image: ${sharpError.message}`);
        });

      this.logger.info({
        functionName: this.transformAndUpload.name,
        message: 'Image transformation completed',
        data: { ...logData, transformedSize: transformedBuffer.length },
      });

      const uniqueFilename = this.generateUniqueFilename(file.filename);
      const transformedFilename = `${uniqueFilename}-${transform.id}`;
      const fullPath = this.getFilePathWithYearMonth(transformedFilename);
      const bucket = this.storage.bucket(this.bucketName);
      const blob = bucket.file(fullPath);

      this.logger.info({
        functionName: this.transformAndUpload.name,
        message: 'Starting upload of transformed image',
        data: { ...logData, fullPath },
      });

      const blobStream = blob.createWriteStream({
        resumable: false,
        metadata: {
          contentType: file.mimetype,
        },
      });

      return new Promise((resolve, reject) => {
        // Manejar errores de stream
        blobStream.on('error', (error) => {
          this.logger.error({
            functionName: this.transformAndUpload.name,
            message: 'Error uploading transformed file',
            data: {
              ...logData,
              fullPath,
            },
            errorName: error.name,
            stack: error.stack!,
          });
          reject(new Error(`Error uploading transformed file: ${error.message}`));
        });

        blobStream.on('finish', () => {
          this.logger.info({
            functionName: this.transformAndUpload.name,
            message: 'Transformed file uploaded, making public',
            data: { ...logData, fullPath },
          });

          blob
            .makePublic()
            .then(() => {
              const fullUrl = this.formatPublicUrl(blob.publicUrl());
              this.logger.info({
                functionName: this.transformAndUpload.name,
                message: 'Transformed file made public successfully',
                data: { ...logData, fullPath, fullUrl },
              });
              resolve({
                publicUrl: fullUrl,
                filename: transformedFilename,
              });
            })
            .catch((error) => {
              this.logger.error({
                functionName: this.transformAndUpload.name,
                message: 'Error making transformed file public',
                data: {
                  ...logData,
                  fullPath,
                },
                errorName: error.name,
                stack: error.stack!,
              });
              reject(new Error(`Error making transformed file public: ${error.message}`));
            });
        });

        // Agregar un manejador de eventos para 'pipe'
        blobStream.on('pipe', () => {
          this.logger.info({
            functionName: this.transformAndUpload.name,
            message: 'Piping data to blob stream',
            data: { ...logData, fullPath },
          });
        });

        // Finalizar el stream con un manejo de errores adicional
        try {
          blobStream.end(transformedBuffer);
        } catch (streamError) {
          this.logger.error({
            functionName: this.transformAndUpload.name,
            message: 'Error ending blob stream',
            data: { ...logData, fullPath },
            errorName: streamError.name,
            stack: streamError.stack!,
          });
          reject(new Error(`Error ending blob stream: ${streamError.message}`));
        }
      });
    } catch (error) {
      this.logger.error({
        functionName: this.transformAndUpload.name,
        message: 'Error transforming file',
        data: logData,
        errorName: error.name,
        stack: error.stack!,
      });

      // En lugar de propagar el error, devolvemos un objeto que indica que la transformación falló
      // pero permitimos que el proceso continúe con otras transformaciones
      return Promise.resolve({
        publicUrl: 'error',
        filename: `error-${transform.id}`,
      });
    }
  }

  async uploadFile(file: StorageFile): Promise<StorageResult> {
    try {
      if (!file.buffer || !file.filename || !file.mimetype) {
        const error = new Error('Invalid file data provided');

        this.logger.error({
          functionName: this.uploadFile.name,
          message: 'Invalid file data provided',
          data: { filename: file.filename },
          errorName: error.name,
          stack: error.stack!,
        });

        throw error;
      }

      const dataToLog: any = {};

      this.logger.info({
        functionName: this.uploadFile.name,
        message: 'generating unique file name',
        data: dataToLog,
      });

      const uniqueFilename = this.generateUniqueFilename(file.filename);
      const yearMonthPath = this.getYearMonthPath();

      dataToLog.uniqueFilename = uniqueFilename;
      dataToLog.yearMonthPath = yearMonthPath;

      this.logger.info({
        functionName: this.uploadFile.name,
        message: 'ensuring directory exists',
        data: dataToLog,
      });
      await this.ensureDirectoryExists(yearMonthPath);

      // Upload original file with year/month path
      const bucket = this.storage.bucket(this.bucketName);
      const fullPath = this.getFilePathWithYearMonth(uniqueFilename);
      const blob = bucket.file(fullPath);
      const blobStream = blob.createWriteStream({
        resumable: false,
        metadata: {
          contentType: file.mimetype,
        },
      });

      dataToLog.fullPath = fullPath;
      this.logger.info({
        functionName: this.uploadFile.name,
        message: 'uploading file to GCP',
        data: dataToLog,
      });

      const originalUpload = await new Promise<StorageResult>((resolve, reject) => {
        blobStream.on('finish', () => {
          blob
            .makePublic()
            .then(() => {
              this.logger.info({
                functionName: this.uploadFile.name,
                message: 'file uploaded to GCP',
                data: dataToLog,
              });
              const fullUrl = this.formatPublicUrl(blob.publicUrl());
              resolve({
                baseUrl: this.baseUrl,
                publicUrl: this.getRelativePath(fullUrl),
                filename: file.filename,
                size: file.buffer.length,
                transforms: {},
              });
            })
            .catch((error) => {
              this.logger.error({
                functionName: this.uploadFile.name,
                message: 'Error making original file public',
                data: { filename: file.filename },
                errorName: error.name,
                stack: error.stack!,
              });
              reject(new Error(`Error making original file public: ${error.message}`));
            });
        });

        blobStream.end(file.buffer);
      });

      // Process transforms in parallel with better error handling
      if (/^image/i.test(file.mimetype)) {
        dataToLog.transforms = this.transforms;
        this.logger.info({
          functionName: this.uploadFile.name,
          message: 'processing transforms',
          data: dataToLog,
        });

        // Usamos Promise.allSettled en lugar de Promise.all para manejar mejor los errores
        const transformPromiseResults = await Promise.allSettled(
          this.transforms.map((transform) => this.transformAndUpload(file, transform)),
        );

        // Filtramos solo las transformaciones exitosas
        const transformResults = transformPromiseResults
          .filter(
            (result): result is PromiseFulfilledResult<{ publicUrl: string; filename: string }> =>
              result.status === 'fulfilled' && result.value.publicUrl !== 'error',
          )
          .map((result) => result.value);

        // Registramos las transformaciones fallidas
        const failedTransforms = transformPromiseResults
          .filter(
            (result) =>
              result.status === 'rejected' ||
              (result.status === 'fulfilled' && result.value.publicUrl === 'error'),
          )
          .map((result, index) => {
            if (result.status === 'rejected') {
              return { transform: this.transforms[index].id, error: result.reason };
            } else {
              return {
                transform: this.transforms[index].id,
                error: 'Transformation failed but continued',
              };
            }
          });

        if (failedTransforms.length > 0) {
          this.logger.warn({
            functionName: this.uploadFile.name,
            message: `${failedTransforms.length} transforms failed but continuing with upload`,
            data: { ...dataToLog, failedTransforms },
          });
        }

        dataToLog.transformResults = transformResults;
        dataToLog.successfulTransforms = transformResults.length;
        dataToLog.failedTransforms = failedTransforms.length;

        this.logger.info({
          functionName: this.uploadFile.name,
          message: 'transforms processed',
          data: dataToLog,
        });

        // Add transform results to the original upload result
        transformResults.forEach(({ publicUrl, filename }) => {
          const transformId = filename.split('-').pop()!.split('.')[0];
          originalUpload.transforms![transformId] = this.getRelativePath(publicUrl);
        });
      }

      dataToLog.originalUpload = originalUpload;
      this.logger.info({
        functionName: this.uploadFile.name,
        message: 'returning upload result',
        data: dataToLog,
      });

      return originalUpload;
    } catch (error) {
      this.logger.error({
        functionName: this.uploadFile.name,
        message: 'Error in uploadFile',
        data: { filename: file.filename },
        errorName: error.name,
        stack: error.stack!,
      });
      throw error;
    }
  }

  async uploadFiles(files: StorageFile[]): Promise<StorageResult[]> {
    if (!files.length) {
      const error = new Error('No files provided for upload');

      this.logger.error({
        functionName: this.uploadFiles.name,
        message: error.message,
        data: {
          totalFiles: files.length,
        },
        errorName: ErrorNameEnum.INVALID_PARAMS,
        stack: error.stack!,
      });

      throw error;
    }

    try {
      // Limitar a 3 cargas concurrentes a la vez
      const concurrency = 3;
      const results = await Promise.all(
        files.map(
          throat(concurrency, async (file) => {
            try {
              return await this.uploadFile(file);
            } catch (error) {
              this.logger.error({
                functionName: this.uploadFiles.name,
                message: 'Failed to upload file in batch',
                data: {
                  filename: file.filename,
                },
                errorName: error.name,
                stack: error.stack!,
              });
              throw error;
            }
          }),
        ),
      );

      this.logger.info({
        functionName: this.uploadFiles.name,
        message: 'Batch upload completed successfully',
      });

      return results;
    } catch (error) {
      this.logger.error({
        functionName: this.uploadFiles.name,
        message: 'Error in batch upload',
        data: {
          totalFiles: files.length,
        },
        errorName: error.name,
        stack: error.stack!,
      });
      throw error;
    }
  }
}
