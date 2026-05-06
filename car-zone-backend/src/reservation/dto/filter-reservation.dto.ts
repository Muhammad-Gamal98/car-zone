import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import {
  ReservationStatus,
  ReservationType,
} from '../schemas/reservation.schema';
import { PaginationDto } from 'src/common';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterReservationDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by reservation type',
    enum: ReservationType,
    example: ReservationType.CAR,
  })
  @IsOptional()
  @IsEnum(ReservationType)
  type?: ReservationType;

  @ApiPropertyOptional({
    description: 'Filter by specific item ID (car, used car, or spare part)',
    example: '60d0fe4f5311236168a109ca',
  })
  @IsOptional()
  @IsMongoId()
  typeId?: string;

  @ApiPropertyOptional({
    description: 'Filter by reservation status',
    enum: ReservationStatus,
    example: ReservationStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;

  @ApiPropertyOptional({
    description: 'Filter by user ID',
    example: '60d0fe4f5311236168a109ca',
  })
  @IsOptional()
  @IsMongoId()
  userId?: string;
}
