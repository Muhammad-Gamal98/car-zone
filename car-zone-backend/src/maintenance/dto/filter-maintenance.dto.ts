import { IsEnum, IsOptional, IsString } from 'class-validator';
import { MaintenanceStatus, MaintenanceType } from '../schemas/maintenance.schema';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class FilterMaintenanceDto extends PaginationDto {
  @IsOptional()
  @IsEnum(MaintenanceStatus)
  status?: MaintenanceStatus;

  @IsOptional()
  @IsEnum(MaintenanceType)
  type?: MaintenanceType;

  @IsOptional()
  @IsString()
  userId?: string;
}
