import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const requiredString = (key: string) =>
  z
    .string({
      required_error: `${key} is required`,
      invalid_type_error: `${key} must be a string`
    })
    .trim()
    .min(1, `${key} is required`);

const commaSeparatedUrls = (key: string) =>
  requiredString(key).superRefine((value, context) => {
    value.split(",").forEach((url) => {
      try {
        new URL(url.trim());
      } catch {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${key} must contain valid URL values`
        });
      }
    });
  });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"], {
    required_error: "NODE_ENV is required"
  }),
  PORT: z.coerce
    .number({
      required_error: "PORT is required",
      invalid_type_error: "PORT must be a number"
    })
    .int()
    .positive(),
  API_VERSION: z.string().trim().min(1).default("v1"),
  MONGO_URI: requiredString("MONGO_URI").refine(
    (value) => value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"),
    "MONGO_URI must be a valid MongoDB connection string"
  ),
  MONGO_DB_NAME: z.string().trim().min(1).default("trao-ai-travel-planner"),
  CLIENT_URL: commaSeparatedUrls("CLIENT_URL"),
  LOG_LEVEL: z.enum(["error", "warn", "info", "http", "debug"]).default("info"),
  JSON_BODY_LIMIT: z.string().trim().default("1mb"),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  JWT_SECRET: requiredString("JWT_SECRET").min(
    32,
    "JWT_SECRET must be at least 32 characters"
  ),
  JWT_EXPIRES_IN: requiredString("JWT_EXPIRES_IN"),
  GEMINI_API_KEY: requiredString("GEMINI_API_KEY"),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-2.5-flash"),
  OPENWEATHER_API_KEY: requiredString("OPENWEATHER_API_KEY"),
  GOOGLE_MAPS_API_KEY: requiredString("GOOGLE_MAPS_API_KEY")
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const formattedErrors = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");

  throw new Error(`Invalid environment variables: ${formattedErrors}`);
}

export const env = parsedEnv.data;
