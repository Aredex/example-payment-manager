import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';

import appConfig from './config/app.config';
import appConfigSchema from './config/app.schema';
import { HealthController } from './health/health.controller';
import { TerminusModule } from '@nestjs/terminus';
import { AppConfigModule } from './shared/app-config/app-config.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getConnectionConfig } from './ormconfig';
import { UploadImagesModule } from './modules/upload-images/upload-images.module';
import { GcpModule } from './infraestructure/gcp/gcp.module';
import { PricingDBModule } from './database/pricing/pricing.module';
import { ChiperDBModule } from './database/chiper/chiper.module';
import { CustomExceptionFilter } from './shared/filters';
import { APP_FILTER } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validationSchema: appConfigSchema,
    }),

    TerminusModule,
    HttpModule,
    AppConfigModule,

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      name: 'chiper',
      useFactory: (configService: ConfigService) => {
        const connectionConfig = getConnectionConfig('chiper');
        return {
          ...connectionConfig,
          logging: configService.get<string>('config.database.log') === 'yes',
          timezone: 'Z',
        };
      },
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      name: 'pricing',
      useFactory: (configService: ConfigService) => {
        const connectionConfig = getConnectionConfig('pricing');
        return {
          ...connectionConfig,
          logging: configService.get<string>('config.database.log') === 'yes',
          timezone: 'Z',
        };
      },
    }),

    UploadImagesModule,
    GcpModule,
    ChiperDBModule,
    PricingDBModule,
  ],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: CustomExceptionFilter,
    },
  ],
  controllers: [HealthController, AppController],
})
export class AppModule {}
