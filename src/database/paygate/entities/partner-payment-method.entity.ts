import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('partnerPaymentMethod')
export class PartnerPaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'partnerId' })
  partnerId: number;

  @Column({ name: 'paymentMethodId' })
  paymentMethodId: number;

  @Column({ name: 'countryCode', length: 3 })
  countryCode: string;

  @Column({ name: 'credentials', type: 'text' })
  credentials: string;

  @Column({ name: 'isActive', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'createdAt' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt' })
  updatedAt: Date;
}
