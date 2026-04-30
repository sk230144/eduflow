import { z } from "zod";

export const lessonSchema = z.object({
  title: z.string().min(1, "Lesson title is required"),
  content: z.string().min(1, "Content is required"),
  order: z.number().int().min(0),
  duration: z.number().int().min(1, "Duration must be at least 1 minute"),
  assignment: z.string().optional(),
});

export const moduleSchema = z.object({
  title: z.string().min(1, "Module title is required"),
  order: z.number().int().min(0),
  lessons: z.array(lessonSchema).default([]),
});

export const courseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  tags: z.array(z.string()).default([]),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  thumbnail: z.string().url().optional().or(z.literal("")),
  modules: z.array(moduleSchema).default([]),
});

export type CourseInput = z.infer<typeof courseSchema>;
