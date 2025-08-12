import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Address } from '../address/entities/address.entity';
import { InfoRegister } from '../info-register/entities/info-register.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Address, InfoRegister])],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [UsersService, TypeOrmModule],
})
export class UsersModule {}
