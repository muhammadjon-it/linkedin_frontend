// Imports
import { z } from "zod";

// Validation
const emailSchema = z.string().trim()
  .min(1, "Enter your email address.")
  .max(254, "Enter an email address with 254 characters or fewer.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.");

const passwordLimit = "Your password must use no more than 72 UTF-8 bytes.";

function isWithinPasswordLimit(password: string) {
  return new TextEncoder().encode(password).length <= 72;
}

// Login
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.")
    .refine(isWithinPasswordLimit, passwordLimit),
});

// Register
export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name."),
  lastName: z.string().trim().min(1, "Enter your last name."),
  email: emailSchema,
  password: z.string().refine((password) => Array.from(password).length >= 6, "Use at least 6 characters.")
    .refine(isWithinPasswordLimit, passwordLimit),
  headline: z.string().trim().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
