import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum LogLevel {
  Info = 'info',
  Warning = 'warning',
  Error = 'error',
  Debug = 'debug'
}

@Entity()
export class SystemLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({
    type: 'enum',
    enum: LogLevel,
  })
  level: LogLevel;

  @Column({ type: 'text' })
  message: string;

  @Column({ nullable: true })
  source: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  // Add fields specific for discrepancy logging
  @Column({ nullable: true })
  operationType: string; // Operation type like 'incoming_discrepancy'

  @Column({ nullable: true })
  userId: number;

  @Column({ nullable: true })
  documentId: number;

  @Column({ nullable: true, type: 'json' }) // Store additional data as JSON
  metadata: Record<string, any>;
}