import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum InventoryCheckStatus {
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

@Entity()
export class InventoryCheck {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'started_by' })
  startedBy: number; // User ID from JWT

  @Column({
    type: 'enum',
    enum: InventoryCheckStatus,
    default: InventoryCheckStatus.InProgress,
  })
  status: InventoryCheckStatus;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt?: Date;

  @Column({ type: 'json', nullable: true })
  items?: any[]; // Store inventory items if needed in the future
}