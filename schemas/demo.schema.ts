import { z } from 'zod';

export const requestDemoSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  workEmail: z.string().email('Please enter a valid work email'),
  organization: z.string().min(1, 'Organization name is required'),
  staffCount: z.enum(['1–50', '51–200', '201–1,000', '1,000+']),
  message: z.string().min(10, 'Please enter at least 10 characters')
});

export type RequestDemoSchemaType = z.infer<typeof requestDemoSchema>;
