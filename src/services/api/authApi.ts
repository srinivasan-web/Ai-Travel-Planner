import {
  apiClient,
  AUTH_USER_STORAGE_KEY,
  clearStoredAuth,
  getStoredAuthToken,
  setStoredAuthToken
} from "./apiClient";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: AuthenticatedUser;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSession {
  user: AuthenticatedUser;
  token: string;
}

const AUTH_REQUEST_TIMEOUT_MS = 15_000;

const getStorage = () => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const isAuthenticatedUser = (value: unknown): value is AuthenticatedUser => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string"
  );
};

export const getStoredUser = () => {
  const rawUser = getStorage()?.getItem(AUTH_USER_STORAGE_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(rawUser);

    return isAuthenticatedUser(parsedUser) ? parsedUser : null;
  } catch {
    return null;
  }
};

export const persistAuthSession = ({ token, user }: AuthSession) => {
  setStoredAuthToken(token);
  getStorage()?.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
};

export const getStoredAuthSession = (): AuthSession | null => {
  const token = getStoredAuthToken();
  const user = getStoredUser();

  if (!token || !user) {
    return null;
  }

  return { token, user };
};

export const authApi = {
  async register(payload: RegisterPayload) {
    const session = await apiClient.post<AuthResponse, RegisterPayload>(
      "/auth/register",
      payload,
      {
        auth: false,
        retry: false,
        timeoutMs: AUTH_REQUEST_TIMEOUT_MS
      }
    );

    persistAuthSession(session);

    return session;
  },

  async login(payload: LoginPayload) {
    const session = await apiClient.post<AuthResponse, LoginPayload>(
      "/auth/login",
      payload,
      {
        auth: false,
        retry: false,
        timeoutMs: AUTH_REQUEST_TIMEOUT_MS
      }
    );

    persistAuthSession(session);

    return session;
  },

  logout(options: { redirectTo?: string | false } = {}) {
    clearStoredAuth();

    if (typeof window === "undefined" || options.redirectTo === false) {
      return;
    }

    window.location.assign(options.redirectTo ?? "/login");
  },

  getSession: getStoredAuthSession,

  isAuthenticated() {
    return Boolean(getStoredAuthSession());
  }
};
