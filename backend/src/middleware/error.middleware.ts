import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import type { ApiErrorResponse } from "../types/api";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";

type MongoServerError = Error & {
  code?: number;
  keyValue?: Record<string, unknown>;
};

const normalizeError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new AppError("Validation failed", 422, true, error.flatten());
  }

  const candidate = error as MongoServerError;

  if (candidate.name === "CastError") {
    return new AppError("Invalid resource identifier", 400);
  }

  if (candidate.code === 11000) {
    return new AppError("Duplicate resource value", 409, true, candidate.keyValue);
  }

  if (candidate.name === "JsonWebTokenError" || candidate.name === "TokenExpiredError") {
    return new AppError("Invalid or expired authentication token", 401);
  }

  const message =
    env.NODE_ENV === "production" ? "Internal server error" : candidate.message;

  return new AppError(message || "Internal server error", 500, false);
};

export const globalErrorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const normalizedError = normalizeError(error);

  logger.error(normalizedError.message, {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode: normalizedError.statusCode,
    stack: normalizedError.stack,
    details: normalizedError.details
  });

  const response: ApiErrorResponse = {
    success: false,
    message: normalizedError.message,
    requestId: req.requestId
  };

  if (env.NODE_ENV !== "production") {
    response.errors = normalizedError.details;
    response.stack = normalizedError.stack;
  }

  res.status(normalizedError.statusCode).json(response);
};

