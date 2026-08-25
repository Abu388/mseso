import { z } from 'zod';

export const contactUsSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  phoneNumber: z.string().min(6, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  companyName: z.string().min(1, 'Company name is required'),
  message: z.string().min(5, 'Message must be at least 5 characters')
});

export type ContactUsSchemaType = z.infer<typeof contactUsSchema>;
