import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Warehouse } from './Warehouse';
import { User } from './User';
import { InventoryItem } from './InventoryItem';

@Entity()
export class InventoryCheck {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  warehouseId: number;

  @Column({ nullable: true })
  startedBy: number;

  @Column({ nullable: true })
  completedBy: number;

  @Column({ default: 'in_progress' })
  status: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @ManyToOne(() => Warehouse)
  warehouse: Warehouse;

  @ManyToOne(() => User)
  startedByUser: User;

  @ManyToOne(() => User)
  completedByUser: User;

  @OneToMany(() => InventoryItem, inventoryItem => inventoryItem.inventory)
  items: InventoryItem[];
}