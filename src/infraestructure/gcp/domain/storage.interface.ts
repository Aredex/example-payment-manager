export interface ImageTransform {
  id: string;
  width: number;
  height: number;
}

export interface StorageFile {
  originalname: string;
  buffer: Buffer;
  mimetype: string;
  filename: string;
}

export interface StorageResult {
  filename: string;
  publicUrl: string;
  baseUrl: string;
  size: number;
  transforms?: {
    [key: string]: string; // id -> publicUrl
  };
}

export interface IStorageService {
  uploadFile(file: StorageFile): Promise<StorageResult>;
  uploadFiles(files: StorageFile[]): Promise<StorageResult[]>;
}
