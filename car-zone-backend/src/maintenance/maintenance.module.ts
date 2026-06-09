import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Maintenance, MaintenanceSchema } from './schemas/maintenance.schema';
import { MaintenanceController } from './maintenance.controller';
import { MaintenanceRepository } from './maintenance.repository';
import { MaintenanceService } from './maintenance.service';
import { CarsModule } from 'src/cars/cars.module';
import { UsedCarsModule } from 'src/used-cars/used-cars.module';
import { ReservationModule } from 'src/reservation/reservation.module';
import { Reservation, ReservationSchema } from 'src/reservation/schemas/reservation.schema';
import { ReservationRepository } from 'src/reservation/reservation.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Maintenance.name, schema: MaintenanceSchema },
      { name: Reservation.name, schema: ReservationSchema },
    ]),
    CarsModule,
    UsedCarsModule,
    ReservationModule,
  ],
  controllers: [MaintenanceController],
  providers: [MaintenanceService, MaintenanceRepository, ReservationRepository],
  exports: [MaintenanceService],
})
export class MaintenanceModule {}
