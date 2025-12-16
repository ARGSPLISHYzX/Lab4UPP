import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Zone } from './Zone';

@Entity()
export class Location {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  zoneId: number;

  @Column()
  code: string;

  @Column({ nullable: true })
  type: string;

  @ManyToOne(() => Zone, zone => zone.locations)
  zone: Zone;
}