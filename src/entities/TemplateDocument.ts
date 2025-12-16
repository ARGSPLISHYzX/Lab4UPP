import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum TemplateType {
  Incoming = 'incoming',
  Expense = 'expense',
  Report = 'report',
  Invoice = 'invoice',
}

@Entity()
export class TemplateDocument {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: TemplateType,
  })
  type: TemplateType;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text' })
  templateContent: string; // HTML, JSON, or other template format

  @Column({ type: 'text', nullable: true })
  filePath?: string; // Path to a physical template file

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt?: Date;

  @Column({ nullable: true })
  createdBy?: number;
}