import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class DocumentItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  documentId: number;

  @Column({ nullable: true })
  batchId: number;

  @Column({ default: 0 })
  quantityExpected: number;

  @Column({ default: 0 })
  quantityActual: number;
}