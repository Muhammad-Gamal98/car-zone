import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { MaintenanceStatus } from '../schemas/maintenance.schema';

export class UpdateMaintenanceStatusDto {
  @IsEnum(MaintenanceStatus)
  status: MaintenanceStatus;

  @IsOptional()
  @IsString()
  @MinLength(5, { message: 'Admin note must be at least 5 characters long' })
  adminNote?: string;
}
