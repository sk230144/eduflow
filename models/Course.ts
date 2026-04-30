import mongoose, { Schema, Document, Types } from "mongoose";

export interface ILesson {
  _id: Types.ObjectId;
  title: string;
  content: string;
  order: number;
  duration: number;
  assignment?: string;
}

export interface IModule {
  _id: Types.ObjectId;
  title: string;
  order: number;
  lessons: ILesson[];
}

export interface ICourse extends Document {
  title: string;
  description: string;
  slug: string;
  instructorId: Types.ObjectId;
  modules: IModule[];
  status: "draft" | "published" | "archived";
  tags: string[];
  thumbnail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  order: { type: Number, required: true },
  duration: { type: Number, required: true },
  assignment: { type: String },
});

const ModuleSchema = new Schema<IModule>({
  title: { type: String, required: true },
  order: { type: Number, required: true },
  lessons: { type: [LessonSchema], default: [] },
});

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    instructorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    modules: { type: [ModuleSchema], default: [] },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    tags: { type: [String], default: [] },
    thumbnail: { type: String },
  },
  { timestamps: true }
);

CourseSchema.index({ slug: 1 });
CourseSchema.index({ instructorId: 1 });
CourseSchema.index({ status: 1 });

export const Course = mongoose.models.Course || mongoose.model<ICourse>("Course", CourseSchema);
