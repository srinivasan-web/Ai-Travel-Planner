import { env } from "./env";

const parseClientOrigins = (clientUrl: string): string[] =>
  clientUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const config = {
  app: {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    apiVersion: env.API_VERSION,
    requestTimeoutMs: env.REQUEST_TIMEOUT_MS,
    jsonBodyLimit: env.JSON_BODY_LIMIT
  },
  database: {
    mongoUri: env.MONGO_URI,
    dbName: env.MONGO_DB_NAME
  },
  security: {
    clientOrigins: parseClientOrigins(env.CLIENT_URL),
    rateLimitWindowMs: env.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: env.RATE_LIMIT_MAX
  },
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN
  },
  ai: {
    geminiApiKey: env.GEMINI_API_KEY,
    geminiModel: env.GEMINI_MODEL
  },
  integrations: {
    openWeatherApiKey: env.OPENWEATHER_API_KEY,
    googleMapsApiKey: env.GOOGLE_MAPS_API_KEY
  },
  logging: {
    level: env.LOG_LEVEL
  }
} as const;
