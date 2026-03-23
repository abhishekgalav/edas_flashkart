import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

@Injectable()
export class AuthService {

  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
  ) { }

  /**
   * 
   * @param name 
   * @param email 
   * @param password 
   * @returns Regiter User Data and Succss msg
   */

  async register(createUserDto: CreateUserDto) {
    const { email, password, name } = createUserDto;

    const existingUser = await this.userService.findOneByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userService.create({
      name,
      email,
      password: hashedPassword,
    });
    console.log('Registered User:', user);
    const payload = { userId: user.id, name: user.name, email: user.email };

    return {
      user: payload,
      access_token: this.jwtService.sign(payload),
    };
  }

  /**
   * @author Abhishek Sharma
   * @param authDto 
   * @returns return the user and access token
   */
  async login(authDto: CreateAuthDto) {
    const { email, password } = authDto;
    const user = await this.userService.findOneByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { userId: user.id, name: user.name, email: user.email };

    return {
      user: payload,
      access_token: this.jwtService.sign(payload),
    };
  }

}
