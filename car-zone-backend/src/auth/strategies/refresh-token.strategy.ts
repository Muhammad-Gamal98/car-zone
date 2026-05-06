import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload, JwtPayloadWithRefreshToken } from '../types';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.refreshToken, // read from HttpOnly cookie
        ExtractJwt.fromAuthHeaderAsBearerToken(), // fallback to Authorization header
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: JwtPayload,
  ): Promise<JwtPayloadWithRefreshToken> {
    const refreshToken =
      req.cookies?.refreshToken ||
      ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (!payload) {
      console.log('🚀 ~ RefreshTokenStrategy ~ validate ~ No payload found');
      throw new UnauthorizedException();
    }

    return { ...payload, refreshToken: refreshToken };
  }
}
