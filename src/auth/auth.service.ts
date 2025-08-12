import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { User } from '../users/entities/user.entity';
import { Address } from '../address/entities/address.entity';
import { InfoRegister } from '../info-register/entities/info-register.entity';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
    @InjectRepository(InfoRegister)
    private infoRegisterRepository: Repository<InfoRegister>,
    private usersService: UsersService,
    private jwtService: JwtService,
  ) { }

  async validateUser(email: string, pass: string) {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.email, sub: user.id, role: user.role };

    // calcula se o perfil está completo
    const hasAddress = await this.addressRepository.findOne({
      where: { user: { user_id: user.userId } },
    });

    const hasInfo = await this.infoRegisterRepository.findOne({
      where: { user: { user_id: user.userId } },
    });

    const profileComplete = !!(hasAddress && hasInfo);

    return {
      access_token: this.jwtService.sign(payload),
      profileComplete,
    };
  }

  //   async login(dto: any) {
  //   const user = await this.usersRepository.findOne({
  //     where: { email: dto.email },
  //     relations: ['address', 'infoRegister'], // carrega dados vinculados
  //   });

  //   if (!user || !(await bcrypt.compare(dto.password, user.password))) {
  //     throw new UnauthorizedException('Credenciais inválidas');
  //   }

  //   const profileComplete =
  //     !!user.address && !!user.infoRegister;

  //   const payload = { sub: user.user_id, role: user.role };
  //   const token = this.jwtService.sign(payload);

  //   return {
  //     access_token: token,
  //     profileComplete, // agora vem true se os dados já existem
  //   };
  // }


  async register(data: any) {
    data.role = 'user';
    return this.usersService.create(data);
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({ where: { email } });
  }
}
