import { Test, TestingModule } from '@nestjs/testing';
import { CredentialsEncryptionService } from './credentials-encryption.service';

describe('CredentialsEncryptionService', () => {
  let service: CredentialsEncryptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CredentialsEncryptionService],
    }).compile();

    service = module.get<CredentialsEncryptionService>(CredentialsEncryptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
