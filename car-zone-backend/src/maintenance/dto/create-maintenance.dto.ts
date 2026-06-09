import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateMaintenanceDto {
  @IsString()
  @IsNotEmpty()
  type: string; // 'car' or 'used-car'

  @IsString()
  @IsNotEmpty()
  typeId: string; // ID of the car or used-car

  @IsString()
  @IsNotEmpty()
  reservationId: string; // ID of the reservation

  @IsString()
  @IsNotEmpty()
  @MinLength(10, { message: 'Note must be at least 10 characters long' })
  note: string;
}
