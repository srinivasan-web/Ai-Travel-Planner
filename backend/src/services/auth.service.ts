import bcrypt from "bcrypt";
import { userRepository, type UserRepository } from "../repositories/user.repository";
import type {
  AuthenticatedUser,
  AuthResponse,
  LoginInput,
  RegisterInput
} from "../types/auth.types";
import { AppError } from "../utils/AppError";
import { signAuthToken } from "../utils/jwt";
import type { UserDocument } from "../models/user.model";

const PASSWORD_SALT_ROUNDS = 12;

export class AuthService {
  constructor(private readonly users: UserRepository = userRepository) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const email = this.normalizeEmail(input.email);
    const existingUser = await this.users.findByEmail(email);

    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);
    const user = await this.users.create({
      name: input.name.trim(),
      email,
      password: hashedPassword
    });

    return this.createAuthResponse(user);
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const email = this.normalizeEmail(input.email);
    const user = await this.users.findByEmailWithPassword(email);

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const passwordMatches = await bcrypt.compare(input.password, user.password);

    if (!passwordMatches) {
      throw new AppError("Invalid email or password", 401);
    }

    return this.createAuthResponse(user);
  }

  private createAuthResponse(user: UserDocument): AuthResponse {
    const safeUser = this.toAuthenticatedUser(user);
    const token = signAuthToken({
      sub: safeUser.id,
      email: safeUser.email
    });

    return {
      user: safeUser,
      token
    };
  }

  private toAuthenticatedUser(user: UserDocument): AuthenticatedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email
    };
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}

export const authService = new AuthService();

