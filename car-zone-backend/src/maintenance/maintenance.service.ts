import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import {
  MaintenanceDocument,
  MaintenanceType,
  MaintenanceStatus,
} from './schemas/maintenance.schema';
import { Car } from '../cars/schemas/car.schema';
import { UsedCar } from '../used-cars/schemas/used-car.schema';
import { MaintenanceRepository } from './maintenance.repository';
import { CarsService } from '../cars/cars.service';
import { UsedCarsService } from '../used-cars/used-cars.service';
import { ReservationRepository } from '../reservation/reservation.repository';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceStatusDto } from './dto/update-maintenance.dto';
import { FilterMaintenanceDto } from './dto/filter-maintenance.dto';
import { PaginatedResult, PaginationUtil } from 'src/common';

const TYPE_REF_MAP: Record<MaintenanceType, string> = {
  [MaintenanceType.CAR]: Car.name,
  [MaintenanceType.USED_CAR]: UsedCar.name,
};

@Injectable()
export class MaintenanceService {
  constructor(
    private maintenanceRepository: MaintenanceRepository,
    private carsService: CarsService,
    private usedCarsService: UsedCarsService,
    private reservationRepository: ReservationRepository,
  ) {}

  async create(
    userId: string,
    dto: CreateMaintenanceDto,
  ): Promise<MaintenanceDocument> {
    // Validate typeId exists
    await this.validateTypeId(dto.type as MaintenanceType, dto.typeId);

    // Validate reservation exists and belongs to user
    const reservation = await this.reservationRepository.findByIdAndUserId(
      dto.reservationId,
      userId,
    );
    if (!reservation) {
      throw new NotFoundException('Reservation not found or does not belong to you');
    }

    return this.maintenanceRepository.create({
      userId: new Types.ObjectId(userId),
      type: dto.type as MaintenanceType,
      typeRef: TYPE_REF_MAP[dto.type as MaintenanceType],
      typeId: new Types.ObjectId(dto.typeId),
      reservationId: new Types.ObjectId(dto.reservationId),
      note: dto.note,
      status: MaintenanceStatus.PENDING,
    });
  }

  async findAll(
    filterDto: FilterMaintenanceDto,
  ): Promise<PaginatedResult<MaintenanceDocument>> {
    const { skip, limit, sort, page } =
      PaginationUtil.getPaginationOptions(filterDto);

    const filter: any = this.buildFilter(filterDto);
    const [data, total] = await Promise.all([
      this.maintenanceRepository.findAll(
        filter,
        {},
        {
          ...(sort ? { sort } : {}),
          ...(limit ? { limit, skip } : {}),
          ...(page ? { page } : {}),
          populate: [
            {
              path: 'typeId',
              populate: [
                { path: 'brand', select: 'name', strictPopulate: false },
                { path: 'bodyType', select: 'name', strictPopulate: false },
                { path: 'fuelType', select: 'name', strictPopulate: false },
                { path: 'transmission', select: 'name', strictPopulate: false },
              ],
            },
            { path: 'userId', select: 'email userName phone address' },
            { path: 'reservationId' },
          ],
        },
      ),
      this.maintenanceRepository.count(filter),
    ]);
    return PaginationUtil.paginate(data, total, page, limit);
  }

  async findMyRequests(
    userId: string,
    filterDto: FilterMaintenanceDto,
  ): Promise<MaintenanceDocument[]> {
    const filter: any = this.buildFilter(filterDto);
    filter.userId = new Types.ObjectId(userId);

    return this.maintenanceRepository.findAll(
      filter,
      {},
      {
        populate: [
          {
            path: 'typeId',
            populate: [
              { path: 'brand', select: 'name', strictPopulate: false },
              { path: 'bodyType', select: 'name', strictPopulate: false },
              { path: 'fuelType', select: 'name', strictPopulate: false },
              { path: 'transmission', select: 'name', strictPopulate: false },
            ],
          },
          { path: 'userId', select: 'email userName phone address' },
          { path: 'reservationId' },
        ],
      },
    );
  }

  async findOneById(id: string): Promise<MaintenanceDocument> {
    const maintenance = await this.maintenanceRepository.findById(id);
    if (!maintenance) throw new NotFoundException('Maintenance request not found');
    return maintenance;
  }

  async findMyOneById(
    id: string,
    userId: string,
  ): Promise<MaintenanceDocument> {
    const maintenance = await this.maintenanceRepository.findByIdAndUserId(
      id,
      userId,
    );
    if (!maintenance) throw new NotFoundException('Maintenance request not found');
    return maintenance;
  }

  async updateStatus(
    id: string,
    dto: UpdateMaintenanceStatusDto,
  ): Promise<MaintenanceDocument> {
    const maintenance = await this.maintenanceRepository.updateStatus(
      id,
      dto.status,
    );
    if (!maintenance) throw new NotFoundException('Maintenance request not found');

    if (dto.adminNote) {
      return this.maintenanceRepository.addAdminNote(id, dto.adminNote);
    }

    return maintenance;
  }

  private buildFilter(filterDto: FilterMaintenanceDto) {
    const filter: any = {};
    if (filterDto.status) {
      filter.status = filterDto.status;
    }
    if (filterDto.type) {
      filter.type = filterDto.type;
    }
    if (filterDto.userId) {
      filter.userId = new Types.ObjectId(filterDto.userId);
    }
    return filter;
  }

  private async validateTypeId(
    type: MaintenanceType,
    typeId: string,
  ): Promise<void> {
    const serviceMap = {
      [MaintenanceType.CAR]: () => this.carsService.findById(typeId),
      [MaintenanceType.USED_CAR]: () => this.usedCarsService.findById(typeId),
    };

    const exists = await serviceMap[type]();
    if (!exists)
      throw new NotFoundException(`${type} with id ${typeId} not found`);
  }
}
