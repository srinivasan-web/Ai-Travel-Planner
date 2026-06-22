import type { CorsOptions } from "cors";
import { config } from "./app.config";

export const corsOptions: CorsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (
      !origin ||
      config.security.clientOrigins.includes("*") ||
      config.security.clientOrigins.includes(origin)
    ) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  }
};
