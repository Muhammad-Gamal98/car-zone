import { Controller, Post, Body, Req, UseGuards, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { IsPublic } from './decorators/is-public.decorator';
import { RegisterUserDto } from './dto/register-user.dto';
import { JwtPayloadWithRefreshToken } from './types';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from 'src/users/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { GetUser } from './decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @IsPublic()
  @Post('register')
  async registerUser(
    @Body() registerUserDto: RegisterUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.registerUser(registerUserDto, res);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('register-admin')
  async registerAdmin(
    @Body() dto: RegisterAdminDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.registerAdmin(dto, res);
  }

  @IsPublic()
  @Post('signin')
  async signin(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.login(loginDto, res);
  }

  @Post('logout')
  async logout(
    @GetUser() user: JwtPayloadWithRefreshToken,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.logout(user.sub, res);
  }
  @IsPublic()
  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  async refresh(
    @GetUser() user: JwtPayloadWithRefreshToken,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    console.log('🚀 ~ AuthController ~ refresh ~ user:', user);
    const { sub, email, role, refreshToken } =
      req.user as JwtPayloadWithRefreshToken;
    return this.authService.refresh(sub, email, role, refreshToken, res);
  }
}
