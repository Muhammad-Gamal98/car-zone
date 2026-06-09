import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Maintenance,
  MaintenanceDocument,
  MaintenanceStatus,
} from './schemas/maintenance.schema';
import { BaseRepository } from '../common/repositories/base.repository';

@Injectable()
export class MaintenanceRepository extends BaseRepository<
  MaintenanceDocument,
  Partial<Maintenance>,
  Partial<Maintenance>
> {
  constructor(
    @InjectModel(Maintenance.name)
    private readonly maintenanceModel: Model<MaintenanceDocument>,
  ) {
    super(maintenanceModel);
  }

  async findByUserId(userId: string) {
    return this.maintenanceModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'email userName phone address')
      .populate('reservationId')
      .populate({
        path: 'typeId',
        populate: [
          { path: 'brand', select: 'name', strictPopulate: false },
          { path: 'bodyType', select: 'name', strictPopulate: false },
          { path: 'fuelType', select: 'name', strictPopulate: false },
          { path: 'transmission', select: 'name', strictPopulate: false },
        ],
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<MaintenanceDocument | null> {
    return this.maintenanceModel
      .findById(id)
      .populate('userId', 'email userName phone address')
      .populate('reservationId')
      .populate({
        path: 'typeId',
        populate: [
          { path: 'brand', select: 'name', strictPopulate: false },
          { path: 'bodyType', select: 'name', strictPopulate: false },
          { path: 'fuelType', select: 'name', strictPopulate: false },
          { path: 'transmission', select: 'name', strictPopulate: false },
        ],
      })
      .exec();
  }

  async findByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<MaintenanceDocument | null> {
    return this.maintenanceModel
      .findOne({
        _id: new Types.ObjectId(id),
        userId: new Types.ObjectId(userId),
      })
      .populate('userId', 'email userName phone address')
      .populate('reservationId')
      .populate({
        path: 'typeId',
        populate: [
          { path: 'brand', select: 'name', strictPopulate: false },
          { path: 'bodyType', select: 'name', strictPopulate: false },
          { path: 'fuelType', select: 'name', strictPopulate: false },
          { path: 'transmission', select: 'name', strictPopulate: false },
        ],
      })
      .exec();
  }

  async updateStatus(
    id: string,
    status: MaintenanceStatus,
  ): Promise<MaintenanceDocument | null> {
    return this.maintenanceModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate('userId', 'email userName phone address')
      .populate('reservationId')
      .populate({
        path: 'typeId',
        populate: [
          { path: 'brand', select: 'name', strictPopulate: false },
          { path: 'bodyType', select: 'name', strictPopulate: false },
          { path: 'fuelType', select: 'name', strictPopulate: false },
          { path: 'transmission', select: 'name', strictPopulate: false },
        ],
      })
      .exec();
  }

  async addAdminNote(
    id: string,
    adminNote: string,
  ): Promise<MaintenanceDocument | null> {
    return this.maintenanceModel
      .findByIdAndUpdate(id, { adminNote }, { new: true })
      .populate('userId', 'email userName phone address')
      .populate('reservationId')
      .populate({
        path: 'typeId',
        populate: [
          { path: 'brand', select: 'name', strictPopulate: false },
          { path: 'bodyType', select: 'name', strictPopulate: false },
          { path: 'fuelType', select: 'name', strictPopulate: false },
          { path: 'transmission', select: 'name', strictPopulate: false },
        ],
      })
      .exec();
  }
}
