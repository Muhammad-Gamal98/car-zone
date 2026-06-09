// src/reservation/reservation.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import {
  ReservationDocument,
  ReservationType,
  ReservationStatus,
} from './schemas/reservation.schema';
import { Car } from '../cars/schemas/car.schema';
import { UsedCar } from '../used-cars/schemas/used-car.schema';
import { SparePart } from '../spare-parts/schemas/spare-part.schema';
import { ReservationRepository } from './reservation.repository';
import { CarsService } from '../cars/cars.service';
import { UsedCarsService } from '../used-cars/used-cars.service';
import { SparePartsService } from '../spare-parts/spare-parts.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation.dto';
import { FilterReservationDto } from './dto/filter-reservation.dto';
import { PaginatedResult, PaginationUtil } from 'src/common';
const TYPE_REF_MAP: Record<ReservationType, string> = {
  [ReservationType.CAR]: Car.name,
  [ReservationType.USED_CAR]: UsedCar.name,
  [ReservationType.SPARE_PART]: SparePart.name,
};

@Injectable()
export class ReservationService {
  constructor(
    private reservationRepository: ReservationRepository,
    private carsService: CarsService, // ← module service
    private usedCarsService: UsedCarsService, // ← module service
    private sparePartsService: SparePartsService, // ← module service
  ) {}

  // ─── Create Reservation ──────────────────────────────────
  async create(
    userId: string,
    dto: CreateReservationDto,
  ): Promise<ReservationDocument> {
    await this.validateTypeId(dto.type, dto.typeId);

    return this.reservationRepository.create({
      userId: new Types.ObjectId(userId),
      type: dto.type,
      typeRef: TYPE_REF_MAP[dto.type],
      typeId: new Types.ObjectId(dto.typeId),
      note: dto.note ?? null,
    });
  }

  // ─── Get All Reservations (admin) ────────────────────────
  async findAll(
    filterDto: FilterReservationDto,
  ): Promise<PaginatedResult<ReservationDocument>> {
    const { skip, limit, sort, page } =
      PaginationUtil.getPaginationOptions(filterDto);

    const filter: any = this.buildFilter(filterDto);
    const [data, total] = await Promise.all([
      this.reservationRepository.findAll(
        filter,
        {},
        {
          ...(sort ? { sort } : {}), // default sort by createdAt desc in repo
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
              // strictPopulate: false, // allow populating across multiple collections
            },
            { path: 'userId', select: 'email userName phone address' },
          ],
        },
      ),
      this.reservationRepository.count(filter),
    ]);
    return PaginationUtil.paginate(data, total, page, limit);
  }

  private buildFilter(filterDto: FilterReservationDto) {
    const filter: any = {};
    if (filterDto.type) {
      filter.type = filterDto.type;
    }
    if (filterDto.typeId) {
      filter.typeId = new Types.ObjectId(filterDto.typeId);
    }
    if (filterDto.status) {
      filter.status = filterDto.status;
    }
    if (filterDto.userId) {
      filter.userId = new Types.ObjectId(filterDto.userId);
    }

    return filter;
  }

  // ─── Get My Reservations (user) ──────────────────────────
  async findMyReservations(
    userId: string,
    filterDto: FilterReservationDto,
  ): Promise<ReservationDocument[]> {
    const filter: any = this.buildFilter(filterDto);
    filter.userId = new Types.ObjectId(userId);
    console.log(
      '🚀 ~ ReservationService ~ findMyReservations ~ filter:',
      filter,
    );
    return this.reservationRepository.findAll(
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
            // strictPopulate: false, // allow populating across multiple collections
          },
          { path: 'userId', select: 'email userName phone address' },
        ],
      },
    );
  }

  // ─── Get One Reservation ─────────────────────────────────
  async findOneById(id: string): Promise<ReservationDocument> {
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }
  // ─── Get One My Reservation (user) ───────────────────────
  async findMyOneById(
    id: string,
    userId: string,
  ): Promise<ReservationDocument> {
    const reservation = await this.reservationRepository.findByIdAndUserId(
      id,
      userId,
    );
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }
  // ─── Cancel Reservation (user) ───────────────────────────
  async cancel(id: string, userId: string): Promise<ReservationDocument> {
    const reservation = await this.reservationRepository.findByIdAndUserId(
      id,
      userId,
    );
    if (!reservation) throw new NotFoundException('Reservation not found');

    if (reservation.status !== ReservationStatus.PENDING) {
      throw new BadRequestException(
        'Only pending reservations can be cancelled',
      );
    }

    return await this.reservationRepository.updateStatus(
      id,
      ReservationStatus.CANCELLED,
    );
  }

  // ─── Update Status (admin) ───────────────────────────────
  async updateStatus(
    id: string,
    dto: UpdateReservationStatusDto,
  ): Promise<ReservationDocument> {
    const reservation = await this.reservationRepository.updateStatus(
      id,
      dto.status,
    );
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }

  // ─── Validate typeId exists in correct collection ────────
  private async validateTypeId(
    type: ReservationType,
    typeId: string,
  ): Promise<void> {
    const serviceMap = {
      [ReservationType.CAR]: () => this.carsService.findById(typeId),
      [ReservationType.USED_CAR]: () => this.usedCarsService.findById(typeId),
      [ReservationType.SPARE_PART]: () =>
        this.sparePartsService.findById(typeId),
    };

    const exists = await serviceMap[type]();
    if (!exists)
      throw new NotFoundException(`${type} with id ${typeId} not found`);
  }
}

// import { Injectable, NotFoundException } from '@nestjs/common';
// import { ReservationRepository } from './reservation.repository';
// import { CreateReservationDto } from './dto/create-reservation.dto';
// import { UpdateReservationStatusDto } from './dto/update-reservation.dto';
// import { Reservation, ReservationStatus, ReservationType } from './schemas/reservation.schema';

// @Injectable()
// export class ReservationService {
// 	constructor(private readonly reservationRepository: ReservationRepository) {}

// 	async createReservation(userId: string, dto: CreateReservationDto): Promise<Reservation> {
// 		// Map type to typeRef for Mongoose dynamic ref
// 		let typeRef: string;
// 		switch (dto.type) {
// 			case ReservationType.CAR:
// 				typeRef = 'Car';
// 				break;
// 			case ReservationType.USED_CAR:
// 				typeRef = 'UsedCar';
// 				break;
// 			case ReservationType.SPARE_PART:
// 				typeRef = 'SparePart';
// 				break;
// 			default:
// 				throw new NotFoundException('Invalid reservation type');
// 		}
// 		const reservation = await this.reservationRepository.create({
// 			userId,
// 			type: dto.type,
// 			typeRef,
// 			typeId: dto.typeId,
// 			note: dto.note ?? null,
// 			status: ReservationStatus.PENDING,
// 		});
// 		return reservation as Reservation;
// 	}

// 	async getReservationById(id: string): Promise<Reservation | null> {
// 		return this.reservationRepository.findById(id) as Promise<Reservation | null>;
// 	}

// 	async getReservations(filter: {
// 		userId?: string;
// 		type?: ReservationType;
// 		status?: ReservationStatus;
// 	} = {}): Promise<Reservation[]> {
// 		const query: any = {};
// 		if (filter.userId) query.userId = filter.userId;
// 		if (filter.type) query.type = filter.type;
// 		if (filter.status) query.status = filter.status;
// 		return this.reservationRepository.findAll(query) as Promise<Reservation[]>;
// 	}

// 	async updateReservationStatus(id: string, dto: UpdateReservationStatusDto): Promise<Reservation | null> {
// 		return this.reservationRepository.findByIdAndUpdate(id, { status: dto.status }) as Promise<Reservation | null>;
// 	}

// 	async deleteReservation(id: string): Promise<Reservation | null> {
// 		return this.reservationRepository.delete(id) as Promise<Reservation | null>;
// 	}
// }
