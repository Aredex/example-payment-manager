import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([], 'chiper')],
  providers: [],
  exports: [],
})
export class ChiperDBModule {}
