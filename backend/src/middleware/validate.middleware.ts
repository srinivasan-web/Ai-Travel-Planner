import type { RequestHandler } from "express";
import type { z } from "zod";

type RequestValidationTarget = "body" | "query" | "params";

export type RequestValidationSchema = Partial<
  Record<RequestValidationTarget, z.ZodTypeAny>
>;

export const validateRequest =
  (schema: RequestValidationSchema): RequestHandler =>
  (req, _res, next) => {
    try {
      const requestData = req as unknown as Record<RequestValidationTarget, unknown>;

      (Object.keys(schema) as RequestValidationTarget[]).forEach((target) => {
        const validator = schema[target];

        if (!validator) {
          return;
        }

        const result = validator.safeParse(requestData[target]);

        if (!result.success) {
          throw result.error;
        }

        requestData[target] = result.data;
      });

      next();
    } catch (error) {
      next(error);
    }
  };

