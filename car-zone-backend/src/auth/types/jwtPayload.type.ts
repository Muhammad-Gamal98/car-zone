import { UserRole } from 'src/users/schemas/user.schema';

export type JwtPayload = {
  sub: string; // user ID
  email: string;
  role: UserRole;
};
