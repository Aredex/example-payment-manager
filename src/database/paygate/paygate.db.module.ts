import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartnerPaymentMethod } from './entities/partner-payment-method.entity';
import { StorePaymentMethod } from './entities/store-payment-method.entity';
import { PartnerPaymentMethodCustomRepository } from './repositories/partner-payment-method.repository';
import { StorePaymentMethodRepository } from './repositories/store-payment-method.repository';

@Module({
  imports: [TypeOrmModule.forFeature([PartnerPaymentMethod, StorePaymentMethod], 'paygate')],
  providers: [PartnerPaymentMethodCustomRepository, StorePaymentMethodRepository],
  exports: [PartnerPaymentMethodCustomRepository, StorePaymentMethodRepository],
})
export class PaymentGatewayDBModule {}
