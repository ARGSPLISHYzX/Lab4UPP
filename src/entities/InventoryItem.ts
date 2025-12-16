import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class InventoryItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  inventoryId: number;

  @Column({ nullable: true })
  productId: number;

  @Column({ nullable: true })
  locationId: number;

  @Column({ default: 0 })
  quantitySystem: number;

  @Column({ default: 0 })
  quantityActual: number;
}