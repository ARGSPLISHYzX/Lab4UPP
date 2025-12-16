import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Product } from './Product';
import { Warehouse } from './Warehouse';
import { Location } from './Location';
import { SerialNumber } from './SerialNumber';

@Entity()
export class Batch {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  productId: number;

  @Column({ nullable: true })
  warehouseId: number;

  @Column({ nullable: true })
  locationId: number;

  @Column({ nullable: true })
  supplier: string;

  @Column({ type: 'date', nullable: true })
  productionDate: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ default: 0 })
  quantity: number;

  @Column({ type: 'boolean', default: false })
  isExpired: boolean;

  @ManyToOne(() => Product, product => product.batches)
  product: Product;

  @ManyToOne(() => Warehouse)
  warehouse: Warehouse;

  @ManyToOne(() => Location)
  location: Location;

  @OneToMany(() => SerialNumber, serialNumber => serialNumber.batch)
  serialNumbers: SerialNumber[];
}