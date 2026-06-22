import type { Request, RequestHandler } from "express";
import type { AuthenticatedUser } from "../types/auth.types";
import { userRepository } from "../repositories/user.repository";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { verifyAuthToken } from "../utils/jwt";

type OwnerId = string | { toString(): string };

type OwnerResolver = (req: Request) => OwnerId | null | undefined | Promise<OwnerId | null | undefined>;

interface OwnershipOptions {
  notFoundMessage?: string;
  forbiddenMessage?: string;
}

const getBearerToken = (authorizationHeader?: string): string => {
  if (!authorizationHeader) {
    throw new AppError("Authentication token is required", 401);
  }

  const [scheme, token, ...extraParts] = authorizationHeader.trim().split(/\s+/);

  if (scheme !== "Bearer" || !token || extraParts.length > 0) {
    throw new AppError("Authentication token must use Bearer scheme", 401);
  }

  return token;
};

const normalizeOwnerId = (ownerId: OwnerId | null | undefined): string | null => {
  if (!ownerId) {
    return null;
  }

  const normalized = ownerId.toString().trim();

  return normalized.length > 0 ? normalized : null;
};

export const getAuthenticatedUser = (req: Request): AuthenticatedUser => {
  if (!req.user) {
    throw new AppError("Authentication is required", 401);
  }

  return req.user;
};

export const authenticate: RequestHandler = asyncHandler(async (req, _res, next) => {
  const token = getBearerToken(req.headers.authorization);
  const payload = verifyAuthToken(token);
  const user = await userRepository.findById(payload.sub);

  if (!user) {
    throw new AppError("Authenticated user no longer exists", 401);
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email
  };

  next();
});

export const requireSameUserParam =
  (paramName = "userId"): RequestHandler =>
  (req, _res, next) => {
    try {
      const user = getAuthenticatedUser(req);
      const routeUserId = normalizeOwnerId(req.params[paramName]);

      if (!routeUserId) {
        throw new AppError(`Route parameter "${paramName}" is required`, 400);
      }

      if (routeUserId !== user.id) {
        throw new AppError("You can only access your own resources", 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };

export const requireResourceOwner = (
  resolveOwnerId: OwnerResolver,
  options: OwnershipOptions = {}
): RequestHandler =>
  asyncHandler(async (req, _res, next) => {
    const user = getAuthenticatedUser(req);
    const ownerId = normalizeOwnerId(await resolveOwnerId(req));

    if (!ownerId) {
      throw new AppError(options.notFoundMessage ?? "Resource not found", 404);
    }

    if (ownerId !== user.id) {
      throw new AppError(
        options.forbiddenMessage ?? "You are not allowed to access this resource",
        403
      );
    }

    next();
  });

export const authMiddleware = authenticate;
export const requireAuth = authenticate;
