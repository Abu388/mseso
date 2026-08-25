import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid work email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional()
});

export type SignInSchemaType = z.infer<typeof signInSchema>;
