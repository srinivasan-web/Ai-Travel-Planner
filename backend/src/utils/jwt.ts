import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { config } from "../config";
import { AppError } from "./AppError";

const JWT_ISSUER = "trao-ai-travel-planner-api";
const JWT_AUDIENCE = "trao-ai-travel-planner-client";

export interface AuthTokenPayload extends JwtPayload {
  sub: string;
  email: string;
}

export const signAuthToken = (payload: Pick<AuthTokenPayload, "sub" | "email">): string => {
  const options: SignOptions = {
    expiresIn: config.auth.jwtExpiresIn as SignOptions["expiresIn"],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE
  };

  return jwt.sign(payload, config.auth.jwtSecret, options);
};

export const verifyAuthToken = (token: string): AuthTokenPayload => {
  const decoded = jwt.verify(token, config.auth.jwtSecret, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE
  });

  if (typeof decoded === "string" || !decoded.sub || typeof decoded.email !== "string") {
    throw new AppError("Invalid authentication token", 401);
  }

  return decoded as AuthTokenPayload;
};

