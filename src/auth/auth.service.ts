import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { RegisterDto } from './dto/registerUser.dto';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(registerUserDto: RegisterDto) {
    try {
      if (!registerUserDto.email || !registerUserDto.password) {
        throw new BadRequestException('Email and password are required');
      }

      const saltRounds = 10;
      const hash = await bcrypt.hash(registerUserDto.password, saltRounds);

      const user = await this.userService.createUser({
        ...registerUserDto,
        password: hash,
      });

      const payload = { sub: user._id, role: user.role };
      const token = await this.jwtService.signAsync(payload);
      return { access_token: token, user };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error.constructor.name === 'ConflictException'
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async login(email: string, password: string) {
    try {
      if (!email || !password) {
        throw new BadRequestException('Email and password are required');
      }

      const user = await this.userService.getUserByEmail(email);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const payload = { sub: user._id, role: user.role };
      const token = await this.jwtService.signAsync(payload);

      return { access_token: token, user };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to login');
    }
  }
}
