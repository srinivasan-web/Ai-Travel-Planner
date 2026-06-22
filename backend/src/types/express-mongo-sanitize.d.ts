declare module "express-mongo-sanitize" {
  import type { RequestHandler } from "express";

  interface Options {
    replaceWith?: string;
    onSanitize?: (params: { req: unknown; key: string }) => void;
    dryRun?: boolean;
    allowDots?: boolean;
  }

  function mongoSanitize(options?: Options): RequestHandler;

  export = mongoSanitize;
}

