import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Address } from '../../address/entities/address.entity';
import { InfoRegister } from '../../info-register/entities/info-register.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  user_id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: 'user' }) // 'user' | 'admin'
  role: string;

  @Column({ default: false })
  profile_complete: boolean;

  @Column({ type: 'text', default: () => "datetime('now')" })
  createdAt: string;

  @Column({ type: 'text', default: () => "datetime('now')" })
  updatedAt: string;

  @OneToOne(() => Address, (address) => address.user, { cascade: true })
  address: Address;

  @OneToOne(() => InfoRegister, (info) => info.user, { cascade: true })
  infoRegister: InfoRegister;
}
