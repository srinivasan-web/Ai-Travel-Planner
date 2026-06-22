import http from "http";
import app from "./app";
import { config, connectDB, disconnectDB } from "./config";
import { logger } from "./utils/logger";

const server = http.createServer(app);
server.requestTimeout = config.app.requestTimeoutMs;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    server.listen(config.app.port, () => {
      logger.info(`Server running on port ${config.app.port}`, {
        environment: config.app.nodeEnv,
        apiBaseUrl: `/api/${config.app.apiVersion}`
      });
    });
  } catch (error) {
    logger.error("Failed to start server", { error });
    process.exit(1);
  }
};

const shutdown = (signal: string): void => {
  logger.info(`${signal} received. Shutting down gracefully.`);

  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });

  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
  shutdown("unhandledRejection");
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", { error });
  process.exit(1);
});

void startServer();
