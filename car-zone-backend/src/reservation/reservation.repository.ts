import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Reservation,
  ReservationDocument,
  ReservationStatus,
} from './schemas/reservation.schema';
import { BaseRepository } from '../common/repositories/base.repository';

@Injectable()
export class ReservationRepository extends BaseRepository<
  ReservationDocument,
  Partial<Reservation>,
  Partial<Reservation>
> {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
  ) {
    super(reservationModel);
  }

  // Add custom queries if needed
  async findByUserId(userId: string) {
    console.log('🚀 ~ ReservationRepository ~ findByUserId ~ userId:', userId);
    return this.reservationModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .sort({ createdAt: -1 })
      .exec();
  }
  async findById(id: string): Promise<ReservationDocument | null> {
    return this.reservationModel
      .findById(id)
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .exec();
  }

  async findByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<ReservationDocument | null> {
    return this.reservationModel
      .findOne({
        _id: new Types.ObjectId(id),
        userId: new Types.ObjectId(userId),
      })
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .exec();
  }

  async findByType(type: string) {
    return this.reservationModel
      .find({ type })
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .exec();
  }

  async findByStatus(status: string) {
    return this.reservationModel
      .find({ status })
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .exec();
  }

  async updateStatus(
    id: string,
    status: ReservationStatus,
  ): Promise<ReservationDocument | null> {
    return this.reservationModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate('userId', 'email userName phone address')
      .populate('typeData')
      .exec();
  }

  // async save(reservation: ReservationDocument): Promise<ReservationDocument> {
  //   return reservation.save();
  // }
}
