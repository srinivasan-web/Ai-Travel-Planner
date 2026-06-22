import winston from "winston";
import { env } from "../config/env";

const isProduction = env.NODE_ENV === "production";

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    isProduction
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(({ level, message, timestamp, stack, ...metadata }) => {
            const meta =
              Object.keys(metadata).length > 0 ? ` ${JSON.stringify(metadata)}` : "";
            return `${timestamp} ${level}: ${stack ?? message}${meta}`;
          })
        )
  ),
  transports: [new winston.transports.Console()],
  exitOnError: false
});

