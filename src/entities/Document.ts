import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { DocumentItem } from './DocumentItem';

export enum DocumentType {
  Incoming = 'incoming',
  Expense = 'expense'
}

@Entity()
export class Document {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'enum',
    enum: DocumentType,
  })
  type: DocumentType;

  @Column({ default: 'draft' })
  status: string;

  @Column({ nullable: true })
  createdBy: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @ManyToOne(() => User)
  creator: User;

  @OneToMany(() => DocumentItem, documentItem => documentItem.document)
  items: DocumentItem[];
}