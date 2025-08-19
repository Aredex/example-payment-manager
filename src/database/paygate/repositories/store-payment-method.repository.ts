import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StorePaymentMethod } from '../entities/store-payment-method.entity';

@Injectable()
export class StorePaymentMethodRepository {
  constructor(
    @InjectRepository(StorePaymentMethod, 'paygate')
    private repository: Repository<StorePaymentMethod>,
  ) {}

  async findAll(): Promise<StorePaymentMethod[]> {
    return this.repository.find();
  }

  async findOneById(id: number): Promise<StorePaymentMethod | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findOneByName(name: string): Promise<StorePaymentMethod | null> {
    return this.repository.findOne({ where: { name } });
  }
}
