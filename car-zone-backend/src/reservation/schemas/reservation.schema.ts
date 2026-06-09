import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Car } from '../../cars/schemas/car.schema';
import { UsedCar } from '../../used-cars/schemas/used-car.schema';
import { SparePart } from '../../spare-parts/schemas/spare-part.schema';

export type ReservationDocument = HydratedDocument<Reservation>;

export enum ReservationType {
  CAR = 'car',
  USED_CAR = 'used-car',
  SPARE_PART = 'spare-part',
}

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true, getters: true },
})
export class Reservation {
  id?: string;

  // Who made the reservation
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: User | Types.ObjectId;

  // What type of item
  @Prop({ required: true, enum: ReservationType })
  type: ReservationType;

  // Exact Mongoose model name — used by refPath for populate
  @Prop({ required: true, enum: [Car.name, UsedCar.name, SparePart.name] })
  typeRef: string; // 'Car' | 'UsedCar' | 'SparePart'

  // The id of the item — refs different schema based on type
  @Prop({
    type: Types.ObjectId,
    required: true,
    refPath: 'typeRef', // ← dynamic ref based on type field
  })
  typeId: Car | UsedCar | SparePart | Types.ObjectId;

  // Status of the reservation
  @Prop({
    required: true,
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status: ReservationStatus;

  // Optional note from the user
  @Prop({ default: null })
  note: string | null;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);

// Virtual for dynamic population of typeId into typeData
ReservationSchema.virtual('typeData', {
  ref: (doc: any) => doc.typeRef,
  localField: 'typeId',
  foreignField: '_id',
  justOne: true,
});

// Indexes for common queries
ReservationSchema.index({ userId: 1 });
ReservationSchema.index({ type: 1 });
ReservationSchema.index({ status: 1 });
ReservationSchema.index({ createdAt: -1 });
