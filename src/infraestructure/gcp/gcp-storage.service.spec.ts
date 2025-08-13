import { Test, TestingModule } from '@nestjs/testing';
import { GcpStorageService } from './gcp-storage.service';
import { Storage } from '@google-cloud/storage';
import { StorageFile } from './domain/storage.interface';
import { Logger } from '@chiper-inc/logging-chiper';
import { GcpModuleMockProviders } from './gcp.mock';
import { AppConfigService } from '../../shared/app-config/app.config.service';

Logger.init({
  projectId: '',
  service: '',
  version: '0.0.1',
});

// Mock para @google-cloud/storage
jest.mock('@google-cloud/storage', () => {
  const mockBucket = {
    exists: jest.fn().mockResolvedValue([true]),
    file: jest.fn().mockReturnValue({
      exists: jest.fn().mockResolvedValue([true]),
      save: jest.fn().mockResolvedValue(undefined),
      makePublic: jest.fn().mockResolvedValue(undefined),
      publicUrl: jest
        .fn()
        .mockReturnValue('https://storage.googleapis.com/test-bucket/2023/01/123abc_test.jpg'),
      createWriteStream: jest.fn().mockReturnValue({
        on: jest.fn().mockImplementation(function (event, callback) {
          if (event === 'finish') {
            setTimeout(() => callback(), 10);
          }
          return this;
        }),
        end: jest.fn(),
      }),
    }),
  };

  return {
    Storage: jest.fn().mockImplementation(() => ({
      bucket: jest.fn().mockReturnValue(mockBucket),
    })),
  };
});

// Mock para sharp
jest.mock('sharp', () => {
  return jest.fn().mockImplementation(() => ({
    resize: jest.fn().mockReturnThis(),
    toBuffer: jest.fn().mockResolvedValue(Buffer.from('transformed-image')),
  }));
});

describe('GcpStorageService', () => {
  let service: GcpStorageService;
  let mockStorage: any;
  let mockBucket: any;
  let mockFile: any;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: GcpModuleMockProviders,
    }).compile();

    service = module.get<GcpStorageService>(GcpStorageService);

    // Configurar los mocks correctamente
    mockStorage = new Storage();
    mockBucket = mockStorage.bucket('test-bucket');
    mockFile = mockBucket.file('path/to/file');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should throw an error if GCP configuration is incomplete', () => {
      const incompleteConfig = {
        config: {
          gcp: {
            projectId: undefined,
            keyFilename: '/path/to/key.json',
            bucketName: 'test-bucket',
          },
        },
      };

      expect(() => {
        new GcpStorageService(incompleteConfig as AppConfigService);
      }).toThrow('GCP configuration is incomplete');
    });
  });

  describe('onModuleInit', () => {
    it('should initialize storage and verify bucket exists', async () => {
      await service.onModuleInit();

      expect(Storage).toHaveBeenCalledWith({
        projectId: 'test-project',
        keyFilename: '/path/to/key.json',
      });

      expect(mockStorage.bucket).toHaveBeenCalledWith('test-bucket');
      expect(mockBucket.exists).toHaveBeenCalled();
    });

    it('should throw an error if bucket does not exist', async () => {
      // Configurar el mock para que devuelva false
      mockBucket.exists.mockResolvedValueOnce([false]);

      await expect(service.onModuleInit()).rejects.toThrow('Bucket test-bucket does not exist');
    });

    it('should handle and log errors during initialization', async () => {
      const mockError = new Error('Connection error');
      mockBucket.exists.mockRejectedValueOnce(mockError);

      await expect(service.onModuleInit()).rejects.toThrow('Connection error');
    });
  });

  describe('uploadFile', () => {
    let testFile: StorageFile;

    beforeEach(async () => {
      testFile = {
        originalname: 'test.jpg',
        filename: 'test.jpg',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('test-image'),
      };

      // Inicializar el servicio antes de cada prueba
      await service.onModuleInit();
    });

    it('should upload a file successfully', async () => {
      const result = await service.uploadFile(testFile);

      expect(result).toHaveProperty('publicUrl');
      expect(result).toHaveProperty('filename', 'test.jpg');
      expect(result).toHaveProperty('baseUrl', 'https://storage.googleapis.com/test-bucket');
      expect(result).toHaveProperty('size', testFile.buffer.length);
      expect(result).toHaveProperty('transforms');
    });

    it('should handle non-image files (no transforms)', async () => {
      const pdfFile: StorageFile = {
        originalname: 'document.pdf',
        filename: 'document.pdf',
        mimetype: 'application/pdf',
        buffer: Buffer.from('pdf-content'),
      };

      const result = await service.uploadFile(pdfFile);

      expect(result).toHaveProperty('publicUrl');
      expect(result).toHaveProperty('filename', 'document.pdf');
      expect(result.transforms).toEqual({});
    });

    it('should throw an error if invalid file data is provided', async () => {
      const invalidFile = {} as StorageFile;

      await expect(service.uploadFile(invalidFile)).rejects.toThrow('Invalid file data provided');
    });

    it('should handle errors when making file public', async () => {
      // Configurar el mock para simular un error al hacer público el archivo
      mockFile.makePublic.mockRejectedValueOnce(new Error('Permission denied'));

      await expect(service.uploadFile(testFile)).rejects.toThrow();
    });
  });

  describe('uploadFiles', () => {
    let testFiles: StorageFile[];

    beforeEach(async () => {
      testFiles = [
        {
          originalname: 'test1.jpg',
          filename: 'test1.jpg',
          mimetype: 'image/jpeg',
          buffer: Buffer.from('test-image-1'),
        },
        {
          originalname: 'test2.jpg',
          filename: 'test2.jpg',
          mimetype: 'image/jpeg',
          buffer: Buffer.from('test-image-2'),
        },
      ];

      await service.onModuleInit();
    });

    it('should upload multiple files successfully', async () => {
      const results = await service.uploadFiles(testFiles);

      expect(results).toHaveLength(2);
      expect(results[0]).toHaveProperty('filename', 'test1.jpg');
      expect(results[1]).toHaveProperty('filename', 'test2.jpg');
    });

    it('should throw an error if no files are provided', async () => {
      await expect(service.uploadFiles([])).rejects.toThrow('No files provided for upload');
    });

    it('should handle errors during batch upload', async () => {
      // Espiar el método uploadFile y hacer que falle para el primer archivo
      jest.spyOn(service, 'uploadFile').mockRejectedValueOnce(new Error('Upload failed'));

      await expect(service.uploadFiles(testFiles)).rejects.toThrow('Upload failed');
    });
  });

  describe('private methods', () => {
    let testFile: StorageFile; // Añadir esta definición

    beforeEach(async () => {
      // Inicializar testFile para los tests de métodos privados
      testFile = {
        originalname: 'test.jpg',
        filename: 'test.jpg',
        mimetype: 'image/jpeg',
        buffer: Buffer.from('test-image'),
      };

      await service.onModuleInit();
    });

    it('should generate a unique filename', () => {
      // Acceder al método privado usando any
      const filename = (service as any).generateUniqueFilename('test.jpg');

      expect(filename).toContain('_test.jpg');
      expect(filename.length).toBeGreaterThan('test.jpg'.length);
    });

    it('should get relative path from full URL', () => {
      const fullUrl = 'https://storage.googleapis.com/test-bucket/path/to/file.jpg';
      const relativePath = (service as any).getRelativePath(fullUrl);

      expect(relativePath).toBe('path/to/file.jpg');
    });

    it('should get year/month path', () => {
      // Mock Date para obtener resultados consistentes
      const realDate = global.Date;
      const mockDate = new Date(2023, 0, 15); // 15 de enero de 2023
      global.Date = jest.fn(() => mockDate) as any;
      global.Date.now = realDate.now;

      const yearMonthPath = (service as any).getYearMonthPath();

      expect(yearMonthPath).toBe('2023/01');

      global.Date = realDate; // Restaurar Date original
    });

    it('should get file path with year/month', () => {
      // Mock getYearMonthPath
      jest.spyOn(service as any, 'getYearMonthPath').mockReturnValue('2023/01');

      const filePath = (service as any).getFilePathWithYearMonth('test.jpg');

      expect(filePath).toBe('2023/01/test.jpg');
    });

    it('should ensure directory exists', async () => {
      await (service as any).ensureDirectoryExists('2023/01');

      expect(mockBucket.file).toHaveBeenCalledWith('2023/01/.keep');
      expect(mockFile.exists).toHaveBeenCalled();
    });

    it('should format public URL correctly', () => {
      const url = 'https://storage.googleapis.com/test-bucket/2023%2F01%2Ftest.jpg';
      const formatted = (service as any).formatPublicUrl(url);

      expect(formatted).toBe('https://storage.googleapis.com/test-bucket/2023/01/test.jpg');
    });

    it('should transform and upload an image', async () => {
      const transform = { id: 'T', width: 100, height: 100 };

      const result = await (service as any).transformAndUpload(testFile, transform);

      expect(result).toHaveProperty('publicUrl');
      expect(result).toHaveProperty('filename');
      expect(result.filename).toContain('-T');
    });

    it('should handle errors during image transformation', async () => {
      const transform = { id: 'T', width: 100, height: 100 };

      // Mock sharp para que lance un error
      const mockSharp = require('sharp');
      mockSharp.mockImplementationOnce(() => {
        throw new Error('Transformation error');
      });

      // En lugar de esperar que se lance un error, ahora esperamos un objeto de resultado específico
      const result = await (service as any).transformAndUpload(testFile, transform);

      // Verificamos que el resultado indique un error
      expect(result).toHaveProperty('publicUrl', 'error');
      expect(result).toHaveProperty('filename', `error-${transform.id}`);
    });
  });
});
