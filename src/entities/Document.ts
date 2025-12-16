import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Document {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  type: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ nullable: true })
  createdBy: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}