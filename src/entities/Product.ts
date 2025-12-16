import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Batch } from './Batch';

@Entity()
export class Product {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  sku: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  category: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToMany(() => Batch, batch => batch.product)
  batches: Batch[];
}