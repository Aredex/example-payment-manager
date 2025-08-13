import { Provider } from '@nestjs/common';
// cambia el import a un relative path
import { AppConfigMockProviders } from '../../shared/app-config/app-config.mock';
import { GcpStorageService } from './gcp-storage.service';

export const GcpModuleMockProviders: Provider[] = [GcpStorageService, ...AppConfigMockProviders];
