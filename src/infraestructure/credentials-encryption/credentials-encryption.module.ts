import { Module } from '@nestjs/common';
import { CredentialsEncryptionService } from './credentials-encryption.service';

@Module({
  providers: [CredentialsEncryptionService]
})
export class CredentialsEncryptionModule {}
