import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { InventoryCheck } from './InventoryCheck';
import { Product } from './Product';
import { Location } from './Location';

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

  @ManyToOne(() => InventoryCheck, inventory => inventory.items)
  inventory: InventoryCheck;

  @ManyToOne(() => Product)
  product: Product;

  @ManyToOne(() => Location)
  location: Location;
}