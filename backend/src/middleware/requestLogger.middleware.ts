import { logger } from "../utils/logger";

export const requestLoggerStream = {
  write(message: string) {
    logger.http(message.trim());
  }
};

