import { z } from "zod";

export const cohortSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  courseId: z.string().min(1, "Course is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  status: z.enum(["upcoming", "active", "completed"]).default("upcoming"),
});

export type CohortInput = z.infer<typeof cohortSchema>;
