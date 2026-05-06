export class CreateUserDto {
  userName: string;
  phone: string;
  email: string;
  address?: string;
  hashPassword: string;
  confirmPassword?: string;
  role?: string;
  refreshToken?: string;
}
