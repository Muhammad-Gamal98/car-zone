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
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceStatusDto } from './dto/update-maintenance.dto';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from 'src/users/schemas/user.schema';
import { FilterMaintenanceDto } from './dto/filter-maintenance.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('maintenance')
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  // ─── Create Maintenance Request (user) ─────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Post()
  async create(
    @GetUser('sub') userId: string,
    @Body() dto: CreateMaintenanceDto,
  ) {
    return this.maintenanceService.create(userId, dto);
  }

  // ─── Get All Maintenance Requests (admin) ──────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  async findAll(@Query() filterDto: FilterMaintenanceDto) {
    return this.maintenanceService.findAll(filterDto);
  }

  // ─── Get My Maintenance Requests (user) ────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Get('my')
  async findMy(
    @GetUser('sub') userId: string,
    @Query() filterDto: FilterMaintenanceDto,
  ) {
    return this.maintenanceService.findMyRequests(userId, filterDto);
  }

  // ─── Get My Maintenance Request Details (user) ─────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  @Get('my/:id')
  findMyOne(@Param('id') id: string, @GetUser('sub') userId: string) {
    return this.maintenanceService.findMyOneById(id, userId);
  }

  // ─── Get Maintenance Request Details (admin) ───────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.maintenanceService.findOneById(id);
  }

  // ─── Update Maintenance Status (admin) ─────────────────────
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMaintenanceStatusDto,
  ) {
    return this.maintenanceService.updateStatus(id, dto);
  }
}
