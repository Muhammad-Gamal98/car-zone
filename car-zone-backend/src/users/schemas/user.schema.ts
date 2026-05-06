import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}
@Schema({
  timestamps: true,
  toJSON: {
    getters: true,
    virtuals: true,
    // transform: (doc, ret: Record<string, unknown>) => {
    //   // ret.id = ret._id;

    //   delete ret.__v;
    //   return { ...ret };
    // },
  },
})
export class User {
  id?: string;

  @Prop({ required: true })
  userName: string;

  @Prop()
  phone: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  hashPassword: string;

  @Prop({ enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop({ default: null })
  address: string | null;

  @Prop({ default: null })
  refreshToken: string | null;

  @Prop()
  passwordChangedAt: Date;

  @Prop()
  passwordResetToken: string;

  @Prop()
  passwordResetExpires: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
