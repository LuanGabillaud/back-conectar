import { User } from 'src/users/entities/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';

@Entity('info_register')
export class InfoRegister {
  @PrimaryGeneratedColumn()
  info_id: number;

  @Column()
  user_id: number;

  @Column()
  facade_name: string;

  @Column()
  cnpj: string;

  @Column()
  company_name: string;

  @Column({ nullable: true })
  tags?: string;

  @Column()
  status: string;

  @Column()
  conecta_plus: string;

  @OneToOne(() => User, (user) => user.infoRegister)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'user_id' })
  user: User;
}

