import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}