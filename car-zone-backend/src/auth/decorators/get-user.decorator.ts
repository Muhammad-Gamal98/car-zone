import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayloadWithRefreshToken } from '../types';

export const GetUser = createParamDecorator(
  (
    data: keyof JwtPayloadWithRefreshToken | undefined,
    ctx: ExecutionContext,
  ) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as JwtPayloadWithRefreshToken;
    return data ? user?.[data] : user;
  },
);
