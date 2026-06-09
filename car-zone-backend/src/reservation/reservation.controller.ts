import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ReservationService } from './reservation.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation.dto';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from 'src/users/schemas/user.schema';
import { FilterReservationDto } from './dto/filter-reservation.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('reservations')
@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  // ─── Create Reservation (user) ─────────────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Post()
  async create(
    @GetUser('sub') userId: string,
    @Body() dto: CreateReservationDto,
  ) {
    return this.reservationService.create(userId, dto);
  }

  // ─── Get All Reservations (admin) ────────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  async findAll(@Query() filterDto: FilterReservationDto) {
    return this.reservationService.findAll(filterDto);
  }

  // ─── Get My Reservations (user) ──────────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Get('my')
  async findMy(
    @GetUser('sub') userId: string,
    @Query() filterDto: FilterReservationDto,
  ) {
    return this.reservationService.findMyReservations(userId, filterDto);
  }

  // GET /reservations/my/:id — user gets details of one reservation
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Get('my/:id')
  findMyOne(@Param('id') id: string, @GetUser('sub') userId: string) {
    return this.reservationService.findMyOneById(id, userId);
  }

  // GET /reservations/:id ─── admin gets one reservation details ─────────────────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.reservationService.findOneById(id);
  }

  // PATCH /reservations/:id/cancel — user cancels their own reservation ───────────────────────────
  // @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancel(@Param('id') id: string, @GetUser('sub') userId: string) {
    return this.reservationService.cancel(id, userId);
  }

  // PATCH /reservations/:id/status — admin updates reservation status ───────────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    return this.reservationService.updateStatus(id, dto);
  }
}
