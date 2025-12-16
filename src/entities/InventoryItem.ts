import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { InventoryCheck } from './InventoryCheck';
import { Product } from './Product';
import { Location } from './Location';
import { Ride } from './Ride';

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

  @Column({ nullable: true, name: 'ride_id' })
  rideId?: number;

  @ManyToOne(() => InventoryCheck, inventory => inventory.items)
  inventory: InventoryCheck;

  @ManyToOne(() => Product)
  product: Product;

  @ManyToOne(() => Location)
  location: Location;

  @ManyToOne(() => Ride)
  @JoinColumn({ name: 'ride_id' })
  ride?: Ride;
}