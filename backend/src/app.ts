import compression from "compression";
import cors from "cors";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import { config, corsOptions } from "./config";
import { globalErrorHandler } from "./middleware/error.middleware";
import { notFoundHandler } from "./middleware/notFound.middleware";
import { apiRateLimiter } from "./middleware/rateLimit.middleware";
import { requestContext } from "./middleware/requestContext.middleware";
import { requestLoggerStream } from "./middleware/requestLogger.middleware";
import routes from "./routes";

export const createApp = () => {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(requestContext);
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: config.app.jsonBodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: config.app.jsonBodyLimit }));
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(compression());

  if (config.app.nodeEnv !== "test") {
    app.use(morgan("combined", { stream: requestLoggerStream }));
  }

  app.use(apiRateLimiter);
  app.use(routes);
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
};

const app = createApp();

export default app;
