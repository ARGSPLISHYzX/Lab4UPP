import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Batch } from '../Batch';
import { Location } from '../Location';

@Entity()
export class LocationHistory {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  batchId: number;

  @Column({ nullable: true })
  fromLocationId: number;

  @Column({ nullable: true })
  toLocationId: number;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  movedAt: Date;

  @ManyToOne(() => Batch)
  batch: Batch;

  @ManyToOne(() => Location)
  fromLocation: Location;

  @ManyToOne(() => Location)
  toLocation: Location;
}