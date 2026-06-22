import type { ConnectOptions } from "mongoose";
import mongoose from "mongoose";
import { config } from "./app.config";
import { logger } from "../utils/logger";

type DatabaseStatus = "up" | "down";

interface MongoErrorSummary {
  name: string;
  message: string;
  code?: unknown;
  reason?: string;
  errorLabels?: string[];
}

export interface DatabaseHealth {
  status: DatabaseStatus;
  readyState: number;
  state: string;
  latencyMs: number;
  checkedAt: string;
  message: string;
}

const CONNECTION_RETRY_ATTEMPTS = 5;
const CONNECTION_RETRY_BASE_DELAY_MS = 1000;

const connectionStateNames: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting"
};

const connectionOptions: ConnectOptions = {
  dbName: config.database.dbName,
  maxPoolSize: 10,
  minPoolSize: config.app.nodeEnv === "production" ? 2 : 0,
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 30000,
  maxIdleTimeMS: 60000,
  heartbeatFrequencyMS: 10000,
  retryWrites: true,
  retryReads: true,
  tls: true,
  serverApi: {
    version: "1",
    strict: false,
    deprecationErrors: true
  },
  family: 4,
  appName: "trao-ai-travel-planner-api"
};

let connectionPromise: Promise<typeof mongoose> | null = null;

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

const getConnectionState = (): string =>
  connectionStateNames[mongoose.connection.readyState] ?? "unknown";

const getRetryDelay = (attempt: number): number => {
  const exponentialDelay = CONNECTION_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
  const jitter = Math.floor(Math.random() * 250);

  return exponentialDelay + jitter;
};

const summarizeMongoError = (error: unknown): MongoErrorSummary => {
  const candidate = error as {
    name?: string;
    message?: string;
    code?: unknown;
    reason?: { type?: string };
    errorLabels?: string[];
  };

  return {
    name: candidate.name ?? "MongoError",
    message: candidate.message ?? "Unknown MongoDB error",
    code: candidate.code,
    reason: candidate.reason?.type,
    errorLabels: candidate.errorLabels
  };
};

export const connectDB = async (): Promise<void> => {
  mongoose.set("strictQuery", true);

  if (mongoose.connection.readyState === 1) {
    logger.debug("MongoDB connection already established");
    return;
  }

  if (connectionPromise) {
    await connectionPromise;
    return;
  }

  for (let attempt = 1; attempt <= CONNECTION_RETRY_ATTEMPTS; attempt += 1) {
    try {
      logger.info("Connecting to MongoDB", { attempt });

      connectionPromise = mongoose.connect(config.database.mongoUri, connectionOptions);
      await connectionPromise;

      logger.info("MongoDB connection established", {
        host: mongoose.connection.host,
        database: mongoose.connection.name,
        state: getConnectionState(),
        maxPoolSize: connectionOptions.maxPoolSize,
        minPoolSize: connectionOptions.minPoolSize
      });

      return;
    } catch (error) {
      connectionPromise = null;

      if (attempt >= CONNECTION_RETRY_ATTEMPTS) {
        logger.error("MongoDB connection failed after all retry attempts", {
          attempts: CONNECTION_RETRY_ATTEMPTS,
          error: summarizeMongoError(error)
        });
        throw error;
      }

      const delayMs = getRetryDelay(attempt);

      logger.warn("MongoDB connection failed. Retrying.", {
        attempt,
        nextAttempt: attempt + 1,
        delayMs,
        error: summarizeMongoError(error)
      });

      await wait(delayMs);
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 0) {
    logger.debug("MongoDB connection already closed");
    return;
  }

  connectionPromise = null;
  await mongoose.disconnect();

  logger.info("MongoDB connection closed");
};

export const healthCheck = async (): Promise<DatabaseHealth> => {
  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  const readyState = mongoose.connection.readyState;
  const state = getConnectionState();

  if (readyState !== 1 || !mongoose.connection.db) {
    return {
      status: "down",
      readyState,
      state,
      latencyMs: Date.now() - startedAt,
      checkedAt,
      message: "MongoDB is not connected"
    };
  }

  try {
    await mongoose.connection.db.admin().command({ ping: 1 });

    return {
      status: "up",
      readyState,
      state,
      latencyMs: Date.now() - startedAt,
      checkedAt,
      message: "MongoDB ping successful"
    };
  } catch (error) {
    logger.error("MongoDB health check failed", { error: summarizeMongoError(error) });

    return {
      status: "down",
      readyState,
      state,
      latencyMs: Date.now() - startedAt,
      checkedAt,
      message: "MongoDB ping failed"
    };
  }
};

export const connectDatabase = connectDB;
export const disconnectDatabase = disconnectDB;

mongoose.connection.on("error", (error) => {
  logger.error("MongoDB connection error", { error: summarizeMongoError(error) });
});

mongoose.connection.on("connected", () => {
  logger.info("MongoDB connected");
});

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB reconnected");
});

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});
