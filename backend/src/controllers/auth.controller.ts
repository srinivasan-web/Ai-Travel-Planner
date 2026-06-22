import type { Request, Response } from "express";
import { authService, type AuthService } from "../services/auth.service";
import type { LoginInput, RegisterInput } from "../types/auth.types";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/sendResponse";

export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.register(req.body as RegisterInput);

    return sendSuccess(res, 201, result, "Registration successful");
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.service.login(req.body as LoginInput);

    return sendSuccess(res, 200, result, "Login successful");
  });
}

export const authController = new AuthController();

