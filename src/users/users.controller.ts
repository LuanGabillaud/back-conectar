import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Request,
  UseGuards,
  ForbiddenException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../common/guard/jwt-auth.guard';
import { RolesGuard } from '../common/guard/roles.guard';
import { Roles } from '../common/decorator/roles.decorator';
import { CompleteProfileDto } from './dto/complete-profile.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Only admin can list all users
  @Roles('admin')
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get('me')
  me(@Request() req) {
    return this.usersService.findOne(req.user.userId);
  }

  @Get('me/profile-status')
  async profileStatus(@Request() req) {
    const userId = req.user.userId;
    const complete = await this.usersService.isProfileComplete(userId);
    return { profileComplete: complete };
  }

  @Get('me/profile')
  async myProfile(@Request() req) {
    const userId = req.user.userId;
    return this.usersService.getProfile(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const numericId = +id;
    if (req.user.role === 'admin' || req.user.userId === numericId) {
      const user = await this.usersService.findOne(numericId);
      if (!user) throw new ForbiddenException('User not found');
      return user;
    }
    throw new ForbiddenException('Access denied');
  }

  // Only admin can create users (if you want public register use AuthController.register)
  @Roles('admin')
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto as any);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Request() req) {
    const numericId = +id;
    if (req.user.role === 'admin' || req.user.userId === numericId) {
      return this.usersService.update(numericId, updateUserDto as any);
    }
    throw new ForbiddenException('Access denied');
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const numericId = +id;
    if (req.user.role === 'admin' || req.user.userId === numericId) {
      await this.usersService.remove(numericId);
      return { status: 'deleted' };
    }
    throw new ForbiddenException('Access denied');
  }

  /**
   * Endpoint único para salvar address + info_register (first-time profile completion).
   * Protected — pega userId do token.
   */
  @Post('complete-profile')
  async completeProfile(@Request() req, @Body() dto: CompleteProfileDto) {
    const userId = req.user.userId;
    return this.usersService.completeProfile(userId, dto);
  }
}
