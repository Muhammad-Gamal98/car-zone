import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ReservationType } from '../schemas/reservation.schema';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReservationDto {
  @ApiProperty({
    description: 'Type of reservation',
    enum: ReservationType,
    example: ReservationType.CAR,
  })
  @IsEnum(ReservationType)
  @IsNotEmpty()
  type: ReservationType;

  @ApiProperty({
    description: 'ID of the item being reserved (car, used car, or spare part)',
    example: '60d0fe4f5311236168a109ca',
  })
  @IsMongoId()
  @IsNotEmpty()
  typeId: string;

  @ApiProperty({
    description: 'Optional note from the user about the reservation',
    example: 'I would like to test drive this car.',
  })
  @IsOptional()
  @IsString()
  note?: string;
}
