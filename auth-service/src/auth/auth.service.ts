import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { getMessage } from '../i18n/messages';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private rabbitMQService: RabbitMQService,
  ) {}

  async register(registerDto: RegisterDto, lang = 'en') {
    const existing = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existing) {
      throw new ConflictException(getMessage('USER_ALREADY_EXISTS', lang));
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = this.userRepository.create({ ...registerDto, password: hashedPassword });
    const savedUser = await this.userRepository.save(user);

    await this.rabbitMQService.publish('user.registered', {
      userId: savedUser.id,
      email: savedUser.email,
      firstName: savedUser.firstName,
      timestamp: new Date().toISOString(),
    });

    const token = this.generateToken(savedUser);
    const { password, ...userWithoutPassword } = savedUser;
    return {
      message: getMessage('REGISTRATION_SUCCESS', lang),
      user: userWithoutPassword,
      token,
    };
  }

  async login(loginDto: LoginDto, lang = 'en') {
    const user = await this.userRepository.findOne({ where: { email: loginDto.email } });
    if (!user) {
      throw new UnauthorizedException(getMessage('INVALID_CREDENTIALS', lang));
    }

    const isValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isValid) {
      throw new UnauthorizedException(getMessage('INVALID_CREDENTIALS', lang));
    }

    const token = this.generateToken(user);
    const { password, ...userWithoutPassword } = user;
    return {
      message: getMessage('LOGIN_SUCCESS', lang),
      user: userWithoutPassword,
      token,
    };
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  }

  private generateToken(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return this.jwtService.sign(payload);
  }
}
