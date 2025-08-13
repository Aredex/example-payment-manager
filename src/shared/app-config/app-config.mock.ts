import { Provider } from '@nestjs/common';
import { AppConfigService } from './app.config.service';

const mockConfig = {
  environment: process.env.NODE_ENV || 'development',
  app: {
    port: parseInt(process.env.PORT!, 10) || 8080,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  },
  gcp: {
    projectId: 'test-project',
    keyFilename: '/path/to/key.json',
    bucketName: 'test-bucket',
  },
};

export const AppConfigMockProviders: Provider[] = [
  {
    provide: AppConfigService,
    useValue: {
      config: mockConfig,
    },
  },
];
