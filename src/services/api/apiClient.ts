export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface ApiSuccessResponse<TData> {
  success: true;
  message?: string;
  data: TData;
  requestId?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
  stack?: string;
  requestId?: string;
}

export type ApiClientErrorCode =
  | "HTTP_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "ABORTED"
  | "PARSE_ERROR";

export interface ApiClientErrorOptions {
  status?: number;
  code?: ApiClientErrorCode;
  details?: unknown;
  requestId?: string;
  retryAfterMs?: number;
  cause?: unknown;
}

export class ApiClientError extends Error {
  status?: number;
  code: ApiClientErrorCode;
  details?: unknown;
  requestId?: string;
  retryAfterMs?: number;

  constructor(message: string, options: ApiClientErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? "HTTP_ERROR";
    this.details = options.details;
    this.requestId = options.requestId;
    this.retryAfterMs = options.retryAfterMs;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

export interface RetryOptions {
  attempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  retryableStatuses: number[];
  retryableMethods: HttpMethod[];
  jitter: boolean;
}

export interface ApiRequestOptions<TBody = unknown> {
  method?: HttpMethod;
  body?: TBody;
  query?: QueryParams;
  headers?: HeadersInit;
  auth?: boolean;
  retry?: Partial<RetryOptions> | false;
  timeoutMs?: number;
  signal?: AbortSignal;
  cache?: RequestCache;
  credentials?: RequestCredentials;
  mode?: RequestMode;
}

export interface ResolvedApiRequestConfig<TBody = unknown> {
  url: string;
  path: string;
  method: HttpMethod;
  headers: Headers;
  body?: TBody;
  query?: QueryParams;
  auth: boolean;
  retry: RetryOptions;
  timeoutMs: number;
  signal?: AbortSignal;
  cache?: RequestCache;
  credentials?: RequestCredentials;
  mode?: RequestMode;
}

export type MaybePromise<T> = T | Promise<T>;
export type TokenProvider = () => MaybePromise<string | null | undefined>;
export type UnauthorizedHandler = (error: ApiClientError) => void;
export type ApiRequestInterceptor = (
  config: ResolvedApiRequestConfig
) => MaybePromise<ResolvedApiRequestConfig>;
export type ApiResponseInterceptor = (
  response: ApiSuccessResponse<unknown>,
  config: ResolvedApiRequestConfig
) => MaybePromise<ApiSuccessResponse<unknown>>;
export type ApiResponseErrorInterceptor = (
  error: ApiClientError,
  config?: ResolvedApiRequestConfig
) => MaybePromise<ApiClientError | void>;

export interface ApiClientConfig {
  baseUrl?: string;
  tokenProvider?: TokenProvider;
  onUnauthorized?: UnauthorizedHandler | null;
  defaultTimeoutMs?: number;
  defaultRetry?: Partial<RetryOptions>;
}

declare const process:
  | {
      env: {
        NEXT_PUBLIC_API_BASE_URL?: string;
        NEXT_PUBLIC_BACKEND_URL?: string;
        NEXT_PUBLIC_API_VERSION?: string;
      };
    }
  | undefined;

export const AUTH_TOKEN_STORAGE_KEY = "trao.auth.token";
export const AUTH_USER_STORAGE_KEY = "trao.auth.user";
export const AUTH_EXPIRED_EVENT = "trao.auth.expired";

const DEFAULT_BACKEND_URL = "http://localhost:5000";
const DEFAULT_API_VERSION = "v1";
const DEFAULT_TIMEOUT_MS = 30_000;
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  attempts: 3,
  baseDelayMs: 350,
  maxDelayMs: 3_000,
  retryableStatuses: [408, 425, 429, 500, 502, 503, 504],
  retryableMethods: ["GET", "HEAD", "OPTIONS"],
  jitter: true
};

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");
const trimSlashes = (value: string) => value.replace(/^\/+|\/+$/g, "");

const getPublicEnv = () => {
  if (typeof process === "undefined") {
    return {};
  }

  return process.env;
};

export const resolveApiBaseUrl = () => {
  const env = getPublicEnv();

  if (env.NEXT_PUBLIC_API_BASE_URL) {
    return trimTrailingSlash(env.NEXT_PUBLIC_API_BASE_URL);
  }

  const backendUrl = trimTrailingSlash(
    env.NEXT_PUBLIC_BACKEND_URL ?? DEFAULT_BACKEND_URL
  );
  const apiVersion = trimSlashes(
    env.NEXT_PUBLIC_API_VERSION ?? DEFAULT_API_VERSION
  );

  return `${backendUrl}/api/${apiVersion}`;
};

const isBrowser = () => typeof window !== "undefined";

const getStorage = () => {
  if (!isBrowser()) {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const getCookieSecureAttribute = () =>
  isBrowser() && window.location.protocol === "https:" ? "; Secure" : "";

const getStoredCookie = (name: string) => {
  if (!isBrowser()) {
    return null;
  }

  const match = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match.slice(name.length + 1));
};

const setStoredCookie = (name: string, value: string) => {
  if (!isBrowser()) {
    return;
  }

  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${AUTH_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${getCookieSecureAttribute()}`;
};

const clearStoredCookie = (name: string) => {
  if (!isBrowser()) {
    return;
  }

  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${getCookieSecureAttribute()}`;
};

export const getStoredAuthToken = () =>
  getStorage()?.getItem(AUTH_TOKEN_STORAGE_KEY) ??
  getStoredCookie(AUTH_TOKEN_STORAGE_KEY);

export const setStoredAuthToken = (token: string) => {
  try {
    getStorage()?.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Cookie fallback still keeps the app usable when localStorage is blocked.
  }

  setStoredCookie(AUTH_TOKEN_STORAGE_KEY, token);
};

export const clearStoredAuth = () => {
  const storage = getStorage();

  try {
    storage?.removeItem(AUTH_TOKEN_STORAGE_KEY);
    storage?.removeItem(AUTH_USER_STORAGE_KEY);
  } catch {
    // Ignore storage failures during logout/session expiry cleanup.
  }

  clearStoredCookie(AUTH_TOKEN_STORAGE_KEY);
};

let authRedirectInFlight = false;

const defaultUnauthorizedHandler: UnauthorizedHandler = (error) => {
  clearStoredAuth();

  if (!isBrowser()) {
    return;
  }

  window.dispatchEvent(
    new CustomEvent(AUTH_EXPIRED_EVENT, {
      detail: {
        message: error.message,
        requestId: error.requestId
      }
    })
  );

  const { pathname, search } = window.location;
  const isAuthRoute = pathname === "/login" || pathname === "/register";

  if (isAuthRoute || authRedirectInFlight) {
    return;
  }

  authRedirectInFlight = true;
  const next = `${pathname}${search}`;
  window.location.assign(
    `/login?reason=session-expired&next=${encodeURIComponent(next || "/dashboard")}`
  );
};

const appendSearchParam = (
  params: URLSearchParams,
  key: string,
  value: QueryValue | QueryValue[]
) => {
  if (Array.isArray(value)) {
    value.forEach((item) => appendSearchParam(params, key, item));
    return;
  }

  if (value === null || value === undefined || value === "") {
    return;
  }

  params.append(key, String(value));
};

const buildUrl = (baseUrl: string, path: string, query?: QueryParams) => {
  const normalizedPath = trimSlashes(path);
  const url = new URL(normalizedPath, `${trimTrailingSlash(baseUrl)}/`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      appendSearchParam(url.searchParams, key, value);
    });
  }

  return url.toString();
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isApiSuccessResponse = (
  value: unknown
): value is ApiSuccessResponse<unknown> =>
  isRecord(value) && value.success === true && "data" in value;

const isApiErrorResponse = (value: unknown): value is ApiErrorResponse =>
  isRecord(value) && value.success === false && typeof value.message === "string";

const isBodyInit = (value: unknown): value is BodyInit => {
  if (typeof value === "string") {
    return true;
  }

  if (typeof FormData !== "undefined" && value instanceof FormData) {
    return true;
  }

  if (typeof URLSearchParams !== "undefined" && value instanceof URLSearchParams) {
    return true;
  }

  if (typeof Blob !== "undefined" && value instanceof Blob) {
    return true;
  }

  if (typeof ArrayBuffer !== "undefined" && value instanceof ArrayBuffer) {
    return true;
  }

  if (typeof ReadableStream !== "undefined" && value instanceof ReadableStream) {
    return true;
  }

  return ArrayBuffer.isView(value);
};

const shouldSendJson = (method: HttpMethod, body: unknown) =>
  method !== "GET" && method !== "HEAD" && body !== undefined && !isBodyInit(body);

const serializeBody = (
  method: HttpMethod,
  body: unknown,
  headers: Headers
): BodyInit | undefined => {
  if (method === "GET" || method === "HEAD" || body === undefined) {
    return undefined;
  }

  if (body === null) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    return "null";
  }

  if (isBodyInit(body)) {
    return body;
  }

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return JSON.stringify(body);
};

const parseRetryAfter = (value: string | null) => {
  if (!value) {
    return undefined;
  }

  const seconds = Number(value);

  if (Number.isFinite(seconds)) {
    return Math.max(0, seconds * 1_000);
  }

  const dateMs = Date.parse(value);

  if (Number.isNaN(dateMs)) {
    return undefined;
  }

  return Math.max(0, dateMs - Date.now());
};

const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const calculateDelay = (
  attempt: number,
  retryOptions: RetryOptions,
  retryAfterMs?: number
) => {
  if (retryAfterMs !== undefined) {
    return Math.min(retryAfterMs, retryOptions.maxDelayMs);
  }

  const exponentialDelay = Math.min(
    retryOptions.baseDelayMs * 2 ** (attempt - 1),
    retryOptions.maxDelayMs
  );

  if (!retryOptions.jitter) {
    return exponentialDelay;
  }

  return Math.round(exponentialDelay * (0.75 + Math.random() * 0.5));
};

const normalizeMethod = (method?: HttpMethod) =>
  (method ?? "GET").toUpperCase() as HttpMethod;

const createAbortSignal = (
  sourceSignal: AbortSignal | undefined,
  timeoutMs: number
) => {
  const controller = new AbortController();
  let timedOut = false;

  const abortFromSource = () => {
    controller.abort();
  };

  if (sourceSignal?.aborted) {
    controller.abort();
  } else {
    sourceSignal?.addEventListener("abort", abortFromSource, { once: true });
  }

  const timeoutId =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : undefined;

  return {
    signal: controller.signal,
    didTimeOut: () => timedOut,
    cleanup: () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      sourceSignal?.removeEventListener("abort", abortFromSource);
    }
  };
};

const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === "AbortError";

const toApiClientError = (error: unknown, didTimeOut = false) => {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (didTimeOut || isAbortError(error)) {
    return new ApiClientError(
      didTimeOut ? "Request timed out. Please try again." : "Request was cancelled.",
      {
        status: 0,
        code: didTimeOut ? "TIMEOUT" : "ABORTED",
        cause: error
      }
    );
  }

  return new ApiClientError(
    "Unable to reach the server. Check your connection and try again.",
    {
      status: 0,
      code: "NETWORK_ERROR",
      cause: error
    }
  );
};

export class ApiClient {
  private baseUrl: string;
  private tokenProvider: TokenProvider;
  private onUnauthorized?: UnauthorizedHandler;
  private defaultTimeoutMs: number;
  private defaultRetry: RetryOptions;
  private requestInterceptors: ApiRequestInterceptor[] = [];
  private responseInterceptors: ApiResponseInterceptor[] = [];
  private responseErrorInterceptors: ApiResponseErrorInterceptor[] = [];

  constructor(config: ApiClientConfig = {}) {
    this.baseUrl = trimTrailingSlash(config.baseUrl ?? resolveApiBaseUrl());
    this.tokenProvider = config.tokenProvider ?? getStoredAuthToken;
    this.onUnauthorized =
      config.onUnauthorized === null
        ? undefined
        : config.onUnauthorized ?? defaultUnauthorizedHandler;
    this.defaultTimeoutMs = config.defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.defaultRetry = {
      ...DEFAULT_RETRY_OPTIONS,
      ...config.defaultRetry
    };

    this.addRequestInterceptor(this.injectDefaultsAndAuth);
    this.addResponseErrorInterceptor(this.handleUnauthorized);
  }

  configure(config: ApiClientConfig) {
    if (config.baseUrl) {
      this.baseUrl = trimTrailingSlash(config.baseUrl);
    }

    if (config.tokenProvider) {
      this.tokenProvider = config.tokenProvider;
    }

    if ("onUnauthorized" in config) {
      this.onUnauthorized = config.onUnauthorized ?? undefined;
    }

    if (config.defaultTimeoutMs) {
      this.defaultTimeoutMs = config.defaultTimeoutMs;
    }

    if (config.defaultRetry) {
      this.defaultRetry = {
        ...this.defaultRetry,
        ...config.defaultRetry
      };
    }
  }

  addRequestInterceptor(interceptor: ApiRequestInterceptor) {
    this.requestInterceptors.push(interceptor);

    return () => {
      this.requestInterceptors = this.requestInterceptors.filter(
        (candidate) => candidate !== interceptor
      );
    };
  }

  addResponseInterceptor(interceptor: ApiResponseInterceptor) {
    this.responseInterceptors.push(interceptor);

    return () => {
      this.responseInterceptors = this.responseInterceptors.filter(
        (candidate) => candidate !== interceptor
      );
    };
  }

  addResponseErrorInterceptor(interceptor: ApiResponseErrorInterceptor) {
    this.responseErrorInterceptors.push(interceptor);

    return () => {
      this.responseErrorInterceptors = this.responseErrorInterceptors.filter(
        (candidate) => candidate !== interceptor
      );
    };
  }

  get<TResponse>(
    path: string,
    options: Omit<ApiRequestOptions, "method" | "body"> = {}
  ) {
    return this.request<TResponse>(path, { ...options, method: "GET" });
  }

  post<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<ApiRequestOptions<TBody>, "method" | "body"> = {}
  ) {
    return this.request<TResponse, TBody>(path, {
      ...options,
      method: "POST",
      body
    });
  }

  put<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<ApiRequestOptions<TBody>, "method" | "body"> = {}
  ) {
    return this.request<TResponse, TBody>(path, {
      ...options,
      method: "PUT",
      body
    });
  }

  patch<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<ApiRequestOptions<TBody>, "method" | "body"> = {}
  ) {
    return this.request<TResponse, TBody>(path, {
      ...options,
      method: "PATCH",
      body
    });
  }

  delete<TResponse>(
    path: string,
    options: Omit<ApiRequestOptions, "method" | "body"> = {}
  ) {
    return this.request<TResponse>(path, { ...options, method: "DELETE" });
  }

  async request<TResponse, TBody = unknown>(
    path: string,
    options: ApiRequestOptions<TBody> = {}
  ): Promise<TResponse> {
    const response = await this.requestEnvelope<TResponse, TBody>(path, options);

    return response.data;
  }

  async requestEnvelope<TResponse, TBody = unknown>(
    path: string,
    options: ApiRequestOptions<TBody> = {}
  ): Promise<ApiSuccessResponse<TResponse>> {
    const method = normalizeMethod(options.method);
    const retry = this.resolveRetry(options.retry);
    let lastError: ApiClientError | undefined;

    for (let attempt = 1; attempt <= retry.attempts; attempt += 1) {
      let requestConfig: ResolvedApiRequestConfig<TBody> | undefined;
      let abortController: ReturnType<typeof createAbortSignal> | undefined;

      try {
        requestConfig = await this.applyRequestInterceptors<TBody>({
          url: buildUrl(this.baseUrl, path, options.query),
          path,
          method,
          headers: new Headers(options.headers),
          body: options.body,
          query: options.query,
          auth: options.auth ?? true,
          retry,
          timeoutMs: options.timeoutMs ?? this.defaultTimeoutMs,
          signal: options.signal,
          cache: options.cache,
          credentials: options.credentials,
          mode: options.mode
        });

        abortController = createAbortSignal(
          requestConfig.signal,
          requestConfig.timeoutMs
        );

        const fetchResponse = await fetch(requestConfig.url, {
          method: requestConfig.method,
          headers: requestConfig.headers,
          body: serializeBody(
            requestConfig.method,
            requestConfig.body,
            requestConfig.headers
          ),
          signal: abortController.signal,
          cache: requestConfig.cache,
          credentials: requestConfig.credentials,
          mode: requestConfig.mode
        });

        const envelope = await this.parseResponse<TResponse>(
          fetchResponse,
          requestConfig
        );

        return this.applyResponseInterceptors<TResponse>(envelope, requestConfig);
      } catch (error) {
        const apiError = await this.applyResponseErrorInterceptors(
          toApiClientError(error, abortController?.didTimeOut() ?? false),
          requestConfig
        );

        lastError = apiError;

        if (attempt < retry.attempts && this.shouldRetry(apiError, method, retry)) {
          await delay(calculateDelay(attempt, retry, apiError.retryAfterMs));
          continue;
        }

        throw apiError;
      } finally {
        abortController?.cleanup();
      }
    }

    throw (
      lastError ??
      new ApiClientError("Request failed.", {
        status: 0,
        code: "NETWORK_ERROR"
      })
    );
  }

  private resolveRetry(retry?: Partial<RetryOptions> | false): RetryOptions {
    if (retry === false) {
      return {
        ...this.defaultRetry,
        attempts: 1
      };
    }

    return {
      ...this.defaultRetry,
      ...retry,
      attempts: Math.max(1, retry?.attempts ?? this.defaultRetry.attempts)
    };
  }

  private shouldRetry(
    error: ApiClientError,
    method: HttpMethod,
    retry: RetryOptions
  ) {
    if (!retry.retryableMethods.includes(method)) {
      return false;
    }

    if (error.status === 0) {
      return error.code === "NETWORK_ERROR" || error.code === "TIMEOUT";
    }

    return retry.retryableStatuses.includes(error.status ?? 0);
  }

  private injectDefaultsAndAuth: ApiRequestInterceptor = async (config) => {
    const headers = new Headers(config.headers);

    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    if (shouldSendJson(config.method, config.body) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    if (config.auth && !headers.has("Authorization")) {
      const token = await this.tokenProvider();

      if (token) {
        headers.set(
          "Authorization",
          token.startsWith("Bearer ") ? token : `Bearer ${token}`
        );
      }
    }

    return {
      ...config,
      headers
    };
  };

  private handleUnauthorized: ApiResponseErrorInterceptor = (error, config) => {
    if (error.isUnauthorized && config?.auth !== false) {
      this.onUnauthorized?.(error);
    }

    return error;
  };

  private async applyRequestInterceptors<TBody>(
    config: ResolvedApiRequestConfig<TBody>
  ) {
    let nextConfig: ResolvedApiRequestConfig = config as ResolvedApiRequestConfig;

    for (const interceptor of this.requestInterceptors) {
      nextConfig = await interceptor(nextConfig);
    }

    return nextConfig as ResolvedApiRequestConfig<TBody>;
  }

  private async applyResponseInterceptors<TResponse>(
    response: ApiSuccessResponse<TResponse>,
    config: ResolvedApiRequestConfig
  ) {
    let nextResponse = response as ApiSuccessResponse<unknown>;

    for (const interceptor of this.responseInterceptors) {
      nextResponse = await interceptor(nextResponse, config);
    }

    return nextResponse as ApiSuccessResponse<TResponse>;
  }

  private async applyResponseErrorInterceptors(
    error: ApiClientError,
    config?: ResolvedApiRequestConfig
  ) {
    let nextError = error;

    for (const interceptor of this.responseErrorInterceptors) {
      const interceptedError = await interceptor(nextError, config);

      if (interceptedError) {
        nextError = interceptedError;
      }
    }

    return nextError;
  }

  private async parseResponse<TResponse>(
    response: Response,
    config: ResolvedApiRequestConfig
  ): Promise<ApiSuccessResponse<TResponse>> {
    const payload = await this.parsePayload(response);
    const requestId =
      response.headers.get("x-request-id") ??
      (isRecord(payload) && typeof payload.requestId === "string"
        ? payload.requestId
        : undefined);

    if (!response.ok) {
      if (isApiErrorResponse(payload)) {
        throw new ApiClientError(payload.message, {
          status: response.status,
          code: "HTTP_ERROR",
          details: payload.errors,
          requestId: payload.requestId ?? requestId,
          retryAfterMs: parseRetryAfter(response.headers.get("Retry-After")),
          cause: payload
        });
      }

      throw new ApiClientError(
        response.statusText || `Request failed with status ${response.status}`,
        {
          status: response.status,
          code: "HTTP_ERROR",
          requestId,
          retryAfterMs: parseRetryAfter(response.headers.get("Retry-After")),
          cause: payload
        }
      );
    }

    if (isApiSuccessResponse(payload)) {
      return payload as ApiSuccessResponse<TResponse>;
    }

    return {
      success: true,
      data: payload as TResponse,
      requestId,
      message: response.statusText || undefined
    };
  }

  private async parsePayload(response: Response) {
    if (response.status === 204 || response.status === 205) {
      return undefined;
    }

    const text = await response.text();

    if (!text) {
      return undefined;
    }

    const contentType = response.headers.get("content-type") ?? "";
    const expectsJson = contentType.includes("application/json");

    if (!expectsJson) {
      return text;
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      throw new ApiClientError("The server returned invalid JSON.", {
        status: response.status,
        code: "PARSE_ERROR",
        requestId: response.headers.get("x-request-id") ?? undefined,
        cause: error
      });
    }
  }
}

export const apiClient = new ApiClient();

export const configureApiClient = (config: ApiClientConfig) => {
  apiClient.configure(config);
};
