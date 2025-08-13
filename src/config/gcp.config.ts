import { registerAs } from '@nestjs/config';

export default registerAs('gcp', () => ({
  storage: {
    projectId: process.env.GCP_PROJECT_ID,
    bucketName: process.env.GCP_BUCKET_NAME,
    keyFilename: process.env.GCP_KEY_FILENAME,
  },
}));
