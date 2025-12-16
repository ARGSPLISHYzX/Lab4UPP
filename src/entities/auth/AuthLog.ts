import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '../User';

@Entity()
export class AuthLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ nullable: true })
  userId: number;

  @Column('inet', { nullable: true })
  ip: string;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @Column()
  success: boolean;

  @ManyToOne(() => User)
  user: User;
}