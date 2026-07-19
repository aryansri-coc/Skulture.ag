import { z } from 'zod'

const strongPassword = z.string()
  .min(8, 'Password must be at least 8 characters long')
  .refine((val) => /[A-Z]/.test(val), { message: 'Must contain at least one uppercase letter (A-Z)' })
  .refine((val) => /[0-9]/.test(val), { message: 'Must contain at least one number (0-9)' })
  .refine((val) => /[^A-Za-z0-9]/.test(val), { message: 'Must contain at least one special character' })

// Auth Schemas
export const LoginSchema = z.object({
  email: z.string().email('Invalid email address').max(100, 'Email must be at most 100 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100, 'Password must be at most 100 characters'),
})

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address').max(100, 'Email must be at most 100 characters'),
  password: strongPassword,
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be at most 50 characters'),
})

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address').max(100, 'Email must be at most 100 characters'),
})

export const ResetPasswordSchema = z.object({
  token: z.string(),
  password: strongPassword,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

// Address Schema
export const AddressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(50, 'Full name must be at most 50 characters'),
  email: z.string().email('Invalid email address').max(100, 'Email must be at most 100 characters'),
  phone: z.string().regex(/^\+91\d{10}$/, 'Phone number must be exactly 10 digits (excluding +91)'),
  street: z.string().min(5, 'Street address is required').max(150, 'Street address must be at most 150 characters'),
  city: z.string().min(2, 'City is required').max(50, 'City must be at most 50 characters'),
  state: z.string().min(2, 'State is required').max(50, 'State must be at most 50 characters'),
  postalCode: z.string().min(5, 'Postal code is required').max(10, 'Postal code must be at most 10 characters'),
  country: z.string().min(2, 'Country is required').max(50, 'Country must be at most 50 characters'),
})

// Review Schema
export const ReviewSchema = z.object({
  productId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, 'Comment must be at least 10 characters').max(500),
})

// Custom Request Schema
export const CustomRequestSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(50, 'Title must be at most 50 characters'),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(1000, 'Description must be at most 1000 characters'),
  phone: z.string().regex(/^\+91\d{10}$/, 'Phone number must be exactly 10 digits (excluding +91)'),
})

// Contact/Inquiry Schema
export const ContactSchema = z.object({
  name: z.string().min(2, 'Name is required').max(50, 'Name must be at most 50 characters'),
  email: z.string().email('Invalid email address').max(100, 'Email must be at most 100 characters'),
  subject: z.string().min(5, 'Subject is required').max(150, 'Subject must be at most 150 characters'),
  message: z.string().min(20, 'Message must be at least 20 characters').max(1000, 'Message must be at most 1000 characters'),
})

// Payment Order Schema
export const PaymentOrderSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().default('INR'),
  description: z.string(),
})

export type LoginFormData = z.infer<typeof LoginSchema>
export type RegisterFormData = z.infer<typeof RegisterSchema>
export type AddressFormData = z.infer<typeof AddressSchema>
export type ReviewFormData = z.infer<typeof ReviewSchema>
export type CustomRequestFormData = z.infer<typeof CustomRequestSchema>
export type ContactFormData = z.infer<typeof ContactSchema>
