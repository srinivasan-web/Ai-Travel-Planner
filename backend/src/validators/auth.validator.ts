import { z } from "zod";
import type { RequestValidationSchema } from "../middleware/validate.middleware";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/\d/, "Password must contain at least one number");

export const registerSchema = {
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name cannot exceed 80 characters"),
    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .max(254, "Email cannot exceed 254 characters")
      .transform((email) => email.toLowerCase()),
    password: passwordSchema
  })
} satisfies RequestValidationSchema;

export const loginSchema = {
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email")
      .max(254, "Email cannot exceed 254 characters")
      .transform((email) => email.toLowerCase()),
    password: z.string().min(1, "Password is required").max(128)
  })
} satisfies RequestValidationSchema;
