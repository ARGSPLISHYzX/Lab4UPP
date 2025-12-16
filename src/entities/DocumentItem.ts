import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Document } from './Document';
import { Batch } from './Batch';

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

  @ManyToOne(() => Document, document => document.items)
  document: Document;

  @ManyToOne(() => Batch)
  batch: Batch;
}