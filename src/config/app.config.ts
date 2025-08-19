import { registerAs } from '@nestjs/config';

// config.database.log

export default registerAs('config', () => {
  return {
    environment: process.env.NODE_ENV || 'development',
    encryptionKey: process.env.ENCRYPTION_KEY,
    encryptionIv: process.env.ENCRYPTION_IV,
    database: {
      log: process.env.DATABASE_LOG,
    },
    app: {
      port: parseInt(process.env.PORT!, 10) || 8080,
      baseUrl: process.env.BASE_URL || 'http://localhost:3000',
    },
    gcp: {
      projectId: process.env.GCP_PROJECT_ID,
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      bucketName: process.env.GCP_BUCKET_NAME,
    },
  };
});
