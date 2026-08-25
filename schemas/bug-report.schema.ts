import { z } from 'zod';

export const reportBugSchema = z.object({
  summary: z.string().min(3, 'Issue summary is required'),
  stepsToReproduce: z.string().min(5, 'Steps to reproduce are required'),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  expectedBehavior: z.string().min(3, 'Expected behavior is required'),
  actualBehavior: z.string().min(3, 'Actual behavior is required'),
  attachmentFile: z.any().optional()
});

export type ReportBugSchemaType = z.infer<typeof reportBugSchema>;
