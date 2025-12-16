import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class SerialNumber {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  batchId: number;

  @Column()
  value: string;
}