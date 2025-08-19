import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('StorePaymentMethod')
export class StorePaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  subtitle: string;

  @Column({ name: 'titleKey' })
  titleKey: string;

  @Column({ name: 'subtitleKey', nullable: true })
  subtitleKey: string;

  @Column({ name: 'iconName' })
  iconName: string;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp', precision: 6 })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deletedAt', type: 'timestamp', precision: 6, nullable: true })
  deletedAt: Date;

  @Column({ name: 'externalTitle', nullable: true })
  externalTitle: string;

  @Column({ name: 'externalSubtitle', nullable: true })
  externalSubtitle: string;

  @Column({ name: 'storePaymentMethodTypeId', default: 1 })
  storePaymentMethodTypeId: number;

  @Column({ name: 'enabledDelivery', default: 0 })
  enabledDelivery: number;
}
