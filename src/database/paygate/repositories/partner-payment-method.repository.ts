import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PartnerPaymentMethod } from '../entities/partner-payment-method.entity';

@Injectable()
export class PartnerPaymentMethodCustomRepository {
  constructor(
    @InjectRepository(PartnerPaymentMethod, 'paygate')
    private repository: Repository<PartnerPaymentMethod>,
  ) {}

  async create(partnerPaymentMethod: PartnerPaymentMethod): Promise<PartnerPaymentMethod> {
    return this.repository.save(this.repository.create(partnerPaymentMethod));
  }

  async findAll(): Promise<PartnerPaymentMethod[]> {
    return this.repository.find();
  }

  async findByPartnerId(partnerId: number): Promise<PartnerPaymentMethod[]> {
    return this.repository.find({ where: { partnerId } });
  }

  async findOneById(id: number): Promise<PartnerPaymentMethod | null> {
    return this.repository.findOne({ where: { id } });
  }

  async save(partnerPaymentMethod: PartnerPaymentMethod): Promise<PartnerPaymentMethod> {
    return this.repository.save(partnerPaymentMethod);
  }

  async remove(partnerPaymentMethod: PartnerPaymentMethod): Promise<PartnerPaymentMethod> {
    return this.repository.remove(partnerPaymentMethod);
  }
}
