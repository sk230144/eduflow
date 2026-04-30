import { z } from "zod";

export const submissionSchema = z.object({
  cohortId: z.string().min(1, "Cohort is required"),
  courseId: z.string().min(1, "Course is required"),
  lessonId: z.string().min(1, "Lesson is required"),
  content: z.string().min(10, "Submission must be at least 10 characters"),
});

export const feedbackSchema = z.object({
  instructorFeedback: z.string().min(1, "Feedback is required"),
  score: z.number().int().min(0).max(100).optional(),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
