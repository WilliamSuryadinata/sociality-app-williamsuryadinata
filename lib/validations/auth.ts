import * as z from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name is required')
      .regex(/^[a-zA-Z\s]+$/, 'Name cannot contain numbers'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .regex(
        /^[a-zA-Z0-9]+$/,
        'Username can only contain letters and numbers (no spaces or symbols)'
      ),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Invalid email format (must include @)'),
    phone: z
      .string()
      .min(1, 'Phone number is required')
      .regex(/^[0-9]+$/, 'Phone number must contain only numbers'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
