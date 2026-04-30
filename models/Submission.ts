import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISubmission extends Document {
  learnerId: Types.ObjectId;
  cohortId: Types.ObjectId;
  courseId: Types.ObjectId;
  lessonId: Types.ObjectId;
  content: string;
  aiFeedback?: string;
  instructorFeedback?: string;
  score?: number;
  status: "pending" | "reviewed";
  submittedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    learnerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    cohortId: { type: Schema.Types.ObjectId, ref: "Cohort", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: Schema.Types.ObjectId, required: true },
    content: { type: String, required: true },
    aiFeedback: { type: String },
    instructorFeedback: { type: String },
    score: { type: Number, min: 0, max: 100 },
    status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

SubmissionSchema.index({ learnerId: 1 });
SubmissionSchema.index({ cohortId: 1 });

export const Submission =
  mongoose.models.Submission || mongoose.model<ISubmission>("Submission", SubmissionSchema);
