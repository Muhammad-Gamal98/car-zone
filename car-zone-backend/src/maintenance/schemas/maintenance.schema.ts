import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { Reservation } from '../../reservation/schemas/reservation.schema';
import { Car } from '../../cars/schemas/car.schema';
import { UsedCar } from '../../used-cars/schemas/used-car.schema';

export type MaintenanceDocument = HydratedDocument<Maintenance>;

export enum MaintenanceType {
  CAR = 'car',
  USED_CAR = 'used-car',
}

export enum MaintenanceStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true, getters: true },
})
export class Maintenance {
  id?: string;

  // Who made the maintenance request
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  userId: User | Types.ObjectId;

  // What type of item (car or used-car)
  @Prop({ required: true, enum: MaintenanceType })
  type: MaintenanceType;

  // Exact Mongoose model name — used by refPath for populate
  @Prop({ required: true, enum: [Car.name, UsedCar.name] })
  typeRef: string; // 'Car' | 'UsedCar'

  // The id of the item — refs different schema based on type
  @Prop({
    type: Types.ObjectId,
    required: true,
    refPath: 'typeRef',
  })
  typeId: Car | UsedCar | Types.ObjectId;

  // Reference to the reservation
  @Prop({ type: Types.ObjectId, ref: Reservation.name, required: true })
  reservationId: Reservation | Types.ObjectId;

  // Status of the maintenance request
  @Prop({
    required: true,
    enum: MaintenanceStatus,
    default: MaintenanceStatus.PENDING,
  })
  status: MaintenanceStatus;

  // Note from the user describing the maintenance needed
  @Prop({ required: true })
  note: string;

  // Admin notes (optional)
  @Prop({ default: null })
  adminNote: string | null;
}

export const MaintenanceSchema = SchemaFactory.createForClass(Maintenance);

// Indexes for common queries
MaintenanceSchema.index({ userId: 1 });
MaintenanceSchema.index({ type: 1 });
MaintenanceSchema.index({ status: 1 });
MaintenanceSchema.index({ reservationId: 1 });
MaintenanceSchema.index({ createdAt: -1 });
