import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { Profile } from './Profile';
import { Role } from './Role';

@Entity()
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  login: string;

  @Column()
  passwordHash: string;

  @Column({ nullable: true })
  roleId: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @OneToOne(() => Profile, profile => profile.user, { onDelete: 'CASCADE' })
  @JoinColumn()
  profile: Profile;

  @ManyToOne(() => Role, role => role.users)
  role: Role;
}