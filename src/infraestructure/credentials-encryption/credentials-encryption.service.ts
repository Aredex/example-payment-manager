import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { AppConfigService } from '../../shared/app-config/app.config.service';
import { PaymentMethodCredentials } from './interfaces/payment-method-credentials.interface';

@Injectable()
export class CredentialsEncryptionService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly key: Buffer;
  private readonly iv: Buffer;

  constructor(private configService: AppConfigService) {
    const encryptionKey = this.configService.config.encryptionKey!;
    const encryptionIv = this.configService.config.encryptionIv!;

    this.key = crypto.scryptSync(encryptionKey, 'salt', 32);
    this.iv = Buffer.from(encryptionIv, 'utf8').slice(0, 16);
  }

  encrypt(credentials: PaymentMethodCredentials): string {
    const cipher = crypto.createCipheriv(this.algorithm, this.key, this.iv);
    const credentialsString = JSON.stringify(credentials);
    let encrypted = cipher.update(credentialsString, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  decrypt(encryptedCredentials: string): PaymentMethodCredentials {
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, this.iv);
    let decrypted = decipher.update(encryptedCredentials, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted) as PaymentMethodCredentials;
  }
}
