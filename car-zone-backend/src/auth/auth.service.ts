import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Response } from 'express';
import { UsersService } from '../users/users.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { UserRole } from 'src/users/schemas/user.schema';
import { JwtPayload, Tokens } from './types';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async registerUser(dto: RegisterUserDto, res: Response) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      email: dto.email,
      userName: dto.userName,
      phone: dto.phone,
      address: dto.address,
      role: UserRole.USER,
      hashPassword: hashPassword,
    });
    const tokens = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    await this.storeRefreshToken(user._id.toString(), tokens.refresh_token);
    this.setRefreshTokenCookie(res, tokens.refresh_token);
    return {
      access_token: tokens.access_token,
      user: {
        id: user._id,
        email: user.email,
        userName: user.userName,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
    };
  }

  async registerAdmin(dto: RegisterAdminDto, res: Response) {
    const existingAdmin = await this.usersService.findByEmail(dto.email);
    if (existingAdmin) {
      throw new ConflictException('Admin with this email already exists');
    }
    const hashPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersService.create({
      email: dto.email,
      userName: dto.userName,
      role: UserRole.ADMIN,
      phone: null,
      address: null,
      hashPassword: hashPassword,
    });
    const tokens = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    await this.storeRefreshToken(user._id.toString(), tokens.refresh_token);
    this.setRefreshTokenCookie(res, tokens.refresh_token);
    return {
      access_token: tokens.access_token,
      user: {
        id: user._id,
        email: user.email,
        userName: user.userName,
        role: user.role,
      },
    };
  }
  async login(dto: LoginDto, res: Response) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const isPasswordMatch = await bcrypt.compare(
      dto.password,
      user.hashPassword,
    );
    if (!isPasswordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('🚀 ~ AuthService ~ login ~ user.id:', user.id);
    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.storeRefreshToken(user.id, tokens.refresh_token);
    this.setRefreshTokenCookie(res, tokens.refresh_token);
    return {
      access_token: tokens.access_token,
      user: {
        id: user.id,
        email: user.email,
        userName: user.userName,
        role: user.role,
        ...(user.role === UserRole.USER && {
          phone: user.phone,
          address: user.address,
        }),
      },
    };
  }

  /*// private async validateUser(email: string, pass: string) {
  //   const user = await this.usersService.findByEmail(email);
  //   if (user && (await bcrypt.compare(pass, user.hashPassword))) {
  //     // Remove sensitive fields
  //     const { hashPassword, ...result } = user;
  //     return result;
  //   }
  //   return null;
  // }
*/

  // private async getTokens(user: any) {
  //   const payload = { email: user.email, sub: user.id, role: user.role };
  //   const [access_token, refresh_token] = await Promise.all([
  //     this.jwtService.signAsync(payload, {
  //       secret: process.env.JWT_SECRET || 'secret',
  //       expiresIn: '15m',
  //     }),
  //     this.jwtService.signAsync(payload, {
  //       secret: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
  //       expiresIn: '7d',
  //     }),
  //   ]);

  //   return { access_token, refresh_token };
  // }

  // async login(user: any) {
  //   return this.getTokens(user);
  // }

  async logout(userId: string, res: Response) {
    // For JWT, logout is handled on the client by deleting the token
    await this.usersService.updateRefreshToken(userId, null);
    res.clearCookie('refreshToken');
    return { message: 'Logged out successfully' };
  }

  async refresh(
    userId: string,
    email: string,
    role: UserRole,
    rawRefreshToken: string,
    res: Response,
  ) {
    // return this.getTokens(user);
    const user = await this.getUserIfRefreshTokenMatches(
      rawRefreshToken,
      userId,
    );
    const tokens = await this.generateTokens(user.id, email, role);
    await this.storeRefreshToken(user.id, tokens.refresh_token);
    this.setRefreshTokenCookie(res, tokens.refresh_token);
    return {
      access_token: tokens.access_token,
    };
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: UserRole,
  ): Promise<Tokens> {
    const payload: JwtPayload = { email, role, sub: userId };
    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET || 'secret',
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
        expiresIn: '7d',
      }),
    ]);
    return { access_token, refresh_token };
  }

  private async storeRefreshToken(userId: string, refreshToken: string) {
    console.log('🚀 ~ AuthService ~ storeRefreshToken ~ userId:', userId);
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(userId, hashedRefreshToken);
  }

  private async getUserIfRefreshTokenMatches(
    refreshToken: string,
    userId: string,
  ) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.refreshToken) {
      throw new ForbiddenException('Access denied');
    }
    const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isMatch) {
      throw new ForbiddenException('Access denied');
    }
    return user;
  }

  private async verifyAccessToken(token: string): Promise<JwtPayload> {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'secret',
      });
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async verifyRefreshToken(token: string): Promise<JwtPayload> {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
      });
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private setRefreshTokenCookie(res: Response, refreshToken: string) {
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true, // JS cannot read it
      secure: process.env.NODE_ENV === 'production', // HTTPS only
      sameSite: 'strict', // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }
}
