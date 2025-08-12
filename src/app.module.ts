import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { User } from './users/entities/user.entity';
import { Address } from './address/entities/address.entity';
import { InfoRegister } from './info-register/entities/info-register.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.SQLITE_DB_PATH || '/home/luan-gabillaud/sqlite/Untitled',
      entities: [User, Address, InfoRegister],
      synchronize: false, // DB criado no DBeaver — mantenha false para produção
      logging: false,
    }),
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
