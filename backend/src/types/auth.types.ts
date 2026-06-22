export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: AuthenticatedUser;
  token: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

