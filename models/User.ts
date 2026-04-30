import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "instructor" | "learner";
  avatar?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "instructor", "learner"], default: "learner" },
    avatar: { type: String },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });

export const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
