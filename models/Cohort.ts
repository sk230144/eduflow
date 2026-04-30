import mongoose, { Schema, Document, Types } from "mongoose";

export interface ICohort extends Document {
  name: string;
  courseId: Types.ObjectId;
  instructorId: Types.ObjectId;
  learners: Types.ObjectId[];
  startDate: Date;
  endDate: Date;
  status: "upcoming" | "active" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const CohortSchema = new Schema<ICohort>(
  {
    name: { type: String, required: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    instructorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    learners: [{ type: Schema.Types.ObjectId, ref: "User" }],
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ["upcoming", "active", "completed"], default: "upcoming" },
  },
  { timestamps: true }
);

CohortSchema.index({ instructorId: 1 });
CohortSchema.index({ courseId: 1 });

export const Cohort = mongoose.models.Cohort || mongoose.model<ICohort>("Cohort", CohortSchema);
