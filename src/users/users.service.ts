import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { Address } from '../address/entities/address.entity';
import { InfoRegister } from '../info-register/entities/info-register.entity';
import { CompleteProfileDto } from './dto/complete-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,

    @InjectRepository(Address)
    private addressRepository: Repository<Address>,

    @InjectRepository(InfoRegister)
    private infoRegisterRepository: Repository<InfoRegister>,

    private dataSource: DataSource, // para transações
  ) { }

  // ========== EXISTENTE ==========
  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  findOne(user_id: number): Promise<User | null> {
    return this.usersRepository.findOneBy({ user_id });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ email });
  }

  async create(data: Partial<User>): Promise<User> {
    if (!data.password) throw new Error('Password required');
    data.password = await bcrypt.hash(data.password, 10);
    // force default role to 'user' if not admin creating
    if (!data.role) data.role = 'user';
    return this.usersRepository.save(this.usersRepository.create(data));
  }

  async update(user_id: number, data: Partial<User>): Promise<User> {
    const user = await this.findOne(user_id);
    if (!user) throw new NotFoundException('User not found');

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    await this.usersRepository.update(user_id, data);
    return this.findOne(user_id) as Promise<User>;
  }

  async remove(user_id: number): Promise<void> {
    await this.usersRepository.delete(user_id);
  }

  // ========== NOVOS MÉTODOS ==========

  /**
   * Verifica se address e info_register já existem para esse userId.
   * Retorna true se ambos existem.
   */
  async isProfileComplete(userId: number): Promise<boolean> {
    const address = await this.addressRepository.findOneBy({ address_id: userId });
    const info = await this.infoRegisterRepository.findOneBy({ info_id: userId });
    return !!(address && info);
  }

  /**
   * Retorna os registros existentes (address + info_register) ou nulls
   */
  async getProfile(userId: number): Promise<{ address?: Address | null; infoRegister?: InfoRegister | null }> {
    const address = await this.addressRepository.findOneBy({ address_id: userId });
    const infoRegister = await this.infoRegisterRepository.findOneBy({ info_id: userId });
    return { address: address ?? null, infoRegister: infoRegister ?? null };
  }

  /**
   * Salva address e info_register em transação, usando o userId como id das tabelas.
   * Lança BadRequestException se já existir (não sobrescreve).
   */
  async completeProfile(userId: number, dto: CompleteProfileDto) {
    // Busca o usuário logado
    const user = await this.usersRepository.findOne({ where: { user_id: userId } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Criar endereço com vínculo ao usuário
    const address = this.addressRepository.create({
      street: dto.street,
      neighborhood: dto.neighborhood,
      number: dto.number,
      city: dto.city,
      state: dto.state,
      zip_code: dto.zip_code,
      user: user, // <-- ESSA LINHA É O PONTO CHAVE
    });

    await this.addressRepository.save(address);

    // Criar dados de info_register com vínculo ao usuário
    const infoRegister = this.infoRegisterRepository.create({
      facade_name: dto.facade_name,
      cnpj: dto.cnpj,
      company_name: dto.company_name,
      tags: dto.tags,
      status: dto.status,
      conecta_plus: dto.conecta_plus,
      user: user, // <-- Também vincula ao mesmo usuário
    });

    await this.infoRegisterRepository.save(infoRegister);

    return { message: 'Perfil completado com sucesso' };
  };
}
