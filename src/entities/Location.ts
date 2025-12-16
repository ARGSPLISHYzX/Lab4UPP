import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}