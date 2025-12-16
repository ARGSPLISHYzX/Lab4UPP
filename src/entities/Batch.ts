import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}