(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/services/api/apiClient.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AUTH_EXPIRED_EVENT",
    ()=>AUTH_EXPIRED_EVENT,
    "AUTH_TOKEN_STORAGE_KEY",
    ()=>AUTH_TOKEN_STORAGE_KEY,
    "AUTH_USER_STORAGE_KEY",
    ()=>AUTH_USER_STORAGE_KEY,
    "ApiClient",
    ()=>ApiClient,
    "ApiClientError",
    ()=>ApiClientError,
    "apiClient",
    ()=>apiClient,
    "clearStoredAuth",
    ()=>clearStoredAuth,
    "configureApiClient",
    ()=>configureApiClient,
    "getStoredAuthToken",
    ()=>getStoredAuthToken,
    "resolveApiBaseUrl",
    ()=>resolveApiBaseUrl,
    "setStoredAuthToken",
    ()=>setStoredAuthToken
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
class ApiClientError extends Error {
    status;
    code;
    details;
    requestId;
    retryAfterMs;
    constructor(message, options = {}){
        super(message, {
            cause: options.cause
        });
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
const AUTH_TOKEN_STORAGE_KEY = "trao.auth.token";
const AUTH_USER_STORAGE_KEY = "trao.auth.user";
const AUTH_EXPIRED_EVENT = "trao.auth.expired";
const DEFAULT_BACKEND_URL = "http://localhost:5000";
const DEFAULT_API_VERSION = "v1";
const DEFAULT_TIMEOUT_MS = 30_000;
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const DEFAULT_RETRY_OPTIONS = {
    attempts: 3,
    baseDelayMs: 350,
    maxDelayMs: 3_000,
    retryableStatuses: [
        408,
        425,
        429,
        500,
        502,
        503,
        504
    ],
    retryableMethods: [
        "GET",
        "HEAD",
        "OPTIONS"
    ],
    jitter: true
};
const trimTrailingSlash = (value)=>value.replace(/\/+$/, "");
const trimSlashes = (value)=>value.replace(/^\/+|\/+$/g, "");
const getPublicEnv = ()=>{
    if (typeof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"] === "undefined") {
        return {};
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env;
};
const resolveApiBaseUrl = ()=>{
    const env = getPublicEnv();
    if (env.NEXT_PUBLIC_API_BASE_URL) {
        return trimTrailingSlash(env.NEXT_PUBLIC_API_BASE_URL);
    }
    const backendUrl = trimTrailingSlash(env.NEXT_PUBLIC_BACKEND_URL ?? DEFAULT_BACKEND_URL);
    const apiVersion = trimSlashes(env.NEXT_PUBLIC_API_VERSION ?? DEFAULT_API_VERSION);
    return `${backendUrl}/api/${apiVersion}`;
};
const isBrowser = ()=>("TURBOPACK compile-time value", "object") !== "undefined";
const getStorage = ()=>{
    if (!isBrowser()) //TURBOPACK unreachable
    ;
    try {
        return window.localStorage;
    } catch  {
        return null;
    }
};
const getCookieSecureAttribute = ()=>isBrowser() && window.location.protocol === "https:" ? "; Secure" : "";
const getStoredCookie = (name)=>{
    if (!isBrowser()) //TURBOPACK unreachable
    ;
    const match = document.cookie.split("; ").find((cookie)=>cookie.startsWith(`${name}=`));
    if (!match) {
        return null;
    }
    return decodeURIComponent(match.slice(name.length + 1));
};
const setStoredCookie = (name, value)=>{
    if (!isBrowser()) //TURBOPACK unreachable
    ;
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${AUTH_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${getCookieSecureAttribute()}`;
};
const clearStoredCookie = (name)=>{
    if (!isBrowser()) //TURBOPACK unreachable
    ;
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${getCookieSecureAttribute()}`;
};
const getStoredAuthToken = ()=>getStorage()?.getItem(AUTH_TOKEN_STORAGE_KEY) ?? getStoredCookie(AUTH_TOKEN_STORAGE_KEY);
const setStoredAuthToken = (token)=>{
    try {
        getStorage()?.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } catch  {
    // Cookie fallback still keeps the app usable when localStorage is blocked.
    }
    setStoredCookie(AUTH_TOKEN_STORAGE_KEY, token);
};
const clearStoredAuth = ()=>{
    const storage = getStorage();
    try {
        storage?.removeItem(AUTH_TOKEN_STORAGE_KEY);
        storage?.removeItem(AUTH_USER_STORAGE_KEY);
    } catch  {
    // Ignore storage failures during logout/session expiry cleanup.
    }
    clearStoredCookie(AUTH_TOKEN_STORAGE_KEY);
};
let authRedirectInFlight = false;
const defaultUnauthorizedHandler = (error)=>{
    clearStoredAuth();
    if (!isBrowser()) //TURBOPACK unreachable
    ;
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT, {
        detail: {
            message: error.message,
            requestId: error.requestId
        }
    }));
    const { pathname, search } = window.location;
    const isAuthRoute = pathname === "/login" || pathname === "/register";
    if (isAuthRoute || authRedirectInFlight) {
        return;
    }
    authRedirectInFlight = true;
    const next = `${pathname}${search}`;
    window.location.assign(`/login?reason=session-expired&next=${encodeURIComponent(next || "/dashboard")}`);
};
const appendSearchParam = (params, key, value)=>{
    if (Array.isArray(value)) {
        value.forEach((item)=>appendSearchParam(params, key, item));
        return;
    }
    if (value === null || value === undefined || value === "") {
        return;
    }
    params.append(key, String(value));
};
const buildUrl = (baseUrl, path, query)=>{
    const normalizedPath = trimSlashes(path);
    const url = new URL(normalizedPath, `${trimTrailingSlash(baseUrl)}/`);
    if (query) {
        Object.entries(query).forEach(([key, value])=>{
            appendSearchParam(url.searchParams, key, value);
        });
    }
    return url.toString();
};
const isRecord = (value)=>typeof value === "object" && value !== null && !Array.isArray(value);
const isApiSuccessResponse = (value)=>isRecord(value) && value.success === true && "data" in value;
const isApiErrorResponse = (value)=>isRecord(value) && value.success === false && typeof value.message === "string";
const isBodyInit = (value)=>{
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
const shouldSendJson = (method, body)=>method !== "GET" && method !== "HEAD" && body !== undefined && !isBodyInit(body);
const serializeBody = (method, body, headers)=>{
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
const parseRetryAfter = (value)=>{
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
const delay = (ms)=>new Promise((resolve)=>{
        setTimeout(resolve, ms);
    });
const calculateDelay = (attempt, retryOptions, retryAfterMs)=>{
    if (retryAfterMs !== undefined) {
        return Math.min(retryAfterMs, retryOptions.maxDelayMs);
    }
    const exponentialDelay = Math.min(retryOptions.baseDelayMs * 2 ** (attempt - 1), retryOptions.maxDelayMs);
    if (!retryOptions.jitter) {
        return exponentialDelay;
    }
    return Math.round(exponentialDelay * (0.75 + Math.random() * 0.5));
};
const normalizeMethod = (method)=>(method ?? "GET").toUpperCase();
const createAbortSignal = (sourceSignal, timeoutMs)=>{
    const controller = new AbortController();
    let timedOut = false;
    const abortFromSource = ()=>{
        controller.abort();
    };
    if (sourceSignal?.aborted) {
        controller.abort();
    } else {
        sourceSignal?.addEventListener("abort", abortFromSource, {
            once: true
        });
    }
    const timeoutId = timeoutMs > 0 ? setTimeout(()=>{
        timedOut = true;
        controller.abort();
    }, timeoutMs) : undefined;
    return {
        signal: controller.signal,
        didTimeOut: ()=>timedOut,
        cleanup: ()=>{
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            sourceSignal?.removeEventListener("abort", abortFromSource);
        }
    };
};
const isAbortError = (error)=>error instanceof Error && error.name === "AbortError";
const toApiClientError = (error, didTimeOut = false)=>{
    if (error instanceof ApiClientError) {
        return error;
    }
    if (didTimeOut || isAbortError(error)) {
        return new ApiClientError(didTimeOut ? "Request timed out. Please try again." : "Request was cancelled.", {
            status: 0,
            code: didTimeOut ? "TIMEOUT" : "ABORTED",
            cause: error
        });
    }
    return new ApiClientError("Unable to reach the server. Check your connection and try again.", {
        status: 0,
        code: "NETWORK_ERROR",
        cause: error
    });
};
class ApiClient {
    baseUrl;
    tokenProvider;
    onUnauthorized;
    defaultTimeoutMs;
    defaultRetry;
    requestInterceptors = [];
    responseInterceptors = [];
    responseErrorInterceptors = [];
    constructor(config = {}){
        this.baseUrl = trimTrailingSlash(config.baseUrl ?? resolveApiBaseUrl());
        this.tokenProvider = config.tokenProvider ?? getStoredAuthToken;
        this.onUnauthorized = config.onUnauthorized === null ? undefined : config.onUnauthorized ?? defaultUnauthorizedHandler;
        this.defaultTimeoutMs = config.defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS;
        this.defaultRetry = {
            ...DEFAULT_RETRY_OPTIONS,
            ...config.defaultRetry
        };
        this.addRequestInterceptor(this.injectDefaultsAndAuth);
        this.addResponseErrorInterceptor(this.handleUnauthorized);
    }
    configure(config) {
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
    addRequestInterceptor(interceptor) {
        this.requestInterceptors.push(interceptor);
        return ()=>{
            this.requestInterceptors = this.requestInterceptors.filter((candidate)=>candidate !== interceptor);
        };
    }
    addResponseInterceptor(interceptor) {
        this.responseInterceptors.push(interceptor);
        return ()=>{
            this.responseInterceptors = this.responseInterceptors.filter((candidate)=>candidate !== interceptor);
        };
    }
    addResponseErrorInterceptor(interceptor) {
        this.responseErrorInterceptors.push(interceptor);
        return ()=>{
            this.responseErrorInterceptors = this.responseErrorInterceptors.filter((candidate)=>candidate !== interceptor);
        };
    }
    get(path, options = {}) {
        return this.request(path, {
            ...options,
            method: "GET"
        });
    }
    post(path, body, options = {}) {
        return this.request(path, {
            ...options,
            method: "POST",
            body
        });
    }
    put(path, body, options = {}) {
        return this.request(path, {
            ...options,
            method: "PUT",
            body
        });
    }
    patch(path, body, options = {}) {
        return this.request(path, {
            ...options,
            method: "PATCH",
            body
        });
    }
    delete(path, options = {}) {
        return this.request(path, {
            ...options,
            method: "DELETE"
        });
    }
    async request(path, options = {}) {
        const response = await this.requestEnvelope(path, options);
        return response.data;
    }
    async requestEnvelope(path, options = {}) {
        const method = normalizeMethod(options.method);
        const retry = this.resolveRetry(options.retry);
        let lastError;
        for(let attempt = 1; attempt <= retry.attempts; attempt += 1){
            let requestConfig;
            let abortController;
            try {
                requestConfig = await this.applyRequestInterceptors({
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
                abortController = createAbortSignal(requestConfig.signal, requestConfig.timeoutMs);
                const fetchResponse = await fetch(requestConfig.url, {
                    method: requestConfig.method,
                    headers: requestConfig.headers,
                    body: serializeBody(requestConfig.method, requestConfig.body, requestConfig.headers),
                    signal: abortController.signal,
                    cache: requestConfig.cache,
                    credentials: requestConfig.credentials,
                    mode: requestConfig.mode
                });
                const envelope = await this.parseResponse(fetchResponse, requestConfig);
                return this.applyResponseInterceptors(envelope, requestConfig);
            } catch (error) {
                const apiError = await this.applyResponseErrorInterceptors(toApiClientError(error, abortController?.didTimeOut() ?? false), requestConfig);
                lastError = apiError;
                if (attempt < retry.attempts && this.shouldRetry(apiError, method, retry)) {
                    await delay(calculateDelay(attempt, retry, apiError.retryAfterMs));
                    continue;
                }
                throw apiError;
            } finally{
                abortController?.cleanup();
            }
        }
        throw lastError ?? new ApiClientError("Request failed.", {
            status: 0,
            code: "NETWORK_ERROR"
        });
    }
    resolveRetry(retry) {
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
    shouldRetry(error, method, retry) {
        if (!retry.retryableMethods.includes(method)) {
            return false;
        }
        if (error.status === 0) {
            return error.code === "NETWORK_ERROR" || error.code === "TIMEOUT";
        }
        return retry.retryableStatuses.includes(error.status ?? 0);
    }
    injectDefaultsAndAuth = async (config)=>{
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
                headers.set("Authorization", token.startsWith("Bearer ") ? token : `Bearer ${token}`);
            }
        }
        return {
            ...config,
            headers
        };
    };
    handleUnauthorized = (error, config)=>{
        if (error.isUnauthorized && config?.auth !== false) {
            this.onUnauthorized?.(error);
        }
        return error;
    };
    async applyRequestInterceptors(config) {
        let nextConfig = config;
        for (const interceptor of this.requestInterceptors){
            nextConfig = await interceptor(nextConfig);
        }
        return nextConfig;
    }
    async applyResponseInterceptors(response, config) {
        let nextResponse = response;
        for (const interceptor of this.responseInterceptors){
            nextResponse = await interceptor(nextResponse, config);
        }
        return nextResponse;
    }
    async applyResponseErrorInterceptors(error, config) {
        let nextError = error;
        for (const interceptor of this.responseErrorInterceptors){
            const interceptedError = await interceptor(nextError, config);
            if (interceptedError) {
                nextError = interceptedError;
            }
        }
        return nextError;
    }
    async parseResponse(response, config) {
        const payload = await this.parsePayload(response);
        const requestId = response.headers.get("x-request-id") ?? (isRecord(payload) && typeof payload.requestId === "string" ? payload.requestId : undefined);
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
            throw new ApiClientError(response.statusText || `Request failed with status ${response.status}`, {
                status: response.status,
                code: "HTTP_ERROR",
                requestId,
                retryAfterMs: parseRetryAfter(response.headers.get("Retry-After")),
                cause: payload
            });
        }
        if (isApiSuccessResponse(payload)) {
            return payload;
        }
        return {
            success: true,
            data: payload,
            requestId,
            message: response.statusText || undefined
        };
    }
    async parsePayload(response) {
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
const apiClient = new ApiClient();
const configureApiClient = (config)=>{
    apiClient.configure(config);
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/services/api/authApi.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authApi",
    ()=>authApi,
    "getStoredAuthSession",
    ()=>getStoredAuthSession,
    "getStoredUser",
    ()=>getStoredUser,
    "persistAuthSession",
    ()=>persistAuthSession
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
;
const AUTH_REQUEST_TIMEOUT_MS = 15_000;
const getStorage = ()=>{
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        return window.localStorage;
    } catch  {
        return null;
    }
};
const isAuthenticatedUser = (value)=>{
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const candidate = value;
    return typeof candidate.id === "string" && typeof candidate.name === "string" && typeof candidate.email === "string";
};
const getStoredUser = ()=>{
    const rawUser = getStorage()?.getItem(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AUTH_USER_STORAGE_KEY"]);
    if (!rawUser) {
        return null;
    }
    try {
        const parsedUser = JSON.parse(rawUser);
        return isAuthenticatedUser(parsedUser) ? parsedUser : null;
    } catch  {
        return null;
    }
};
const persistAuthSession = ({ token, user })=>{
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setStoredAuthToken"])(token);
    getStorage()?.setItem(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AUTH_USER_STORAGE_KEY"], JSON.stringify(user));
};
const getStoredAuthSession = ()=>{
    const token = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getStoredAuthToken"])();
    const user = getStoredUser();
    if (!token || !user) {
        return null;
    }
    return {
        token,
        user
    };
};
const authApi = {
    async register (payload) {
        const session = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/auth/register", payload, {
            auth: false,
            retry: false,
            timeoutMs: AUTH_REQUEST_TIMEOUT_MS
        });
        persistAuthSession(session);
        return session;
    },
    async login (payload) {
        const session = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/auth/login", payload, {
            auth: false,
            retry: false,
            timeoutMs: AUTH_REQUEST_TIMEOUT_MS
        });
        persistAuthSession(session);
        return session;
    },
    logout (options = {}) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearStoredAuth"])();
        if (("TURBOPACK compile-time value", "object") === "undefined" || options.redirectTo === false) {
            return;
        }
        window.location.assign(options.redirectTo ?? "/login");
    },
    getSession: getStoredAuthSession,
    isAuthenticated () {
        return Boolean(getStoredAuthSession());
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/services/api/tripApi.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "budgetTiers",
    ()=>budgetTiers,
    "tripApi",
    ()=>tripApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
;
const budgetTiers = [
    "budget",
    "standard",
    "premium",
    "luxury"
];
const tripPath = (tripId)=>`/trips/${encodeURIComponent(tripId)}`;
const tripApi = {
    createTrip (payload) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/trips", payload, {
            retry: false
        });
    },
    listTrips (query = {}) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].get("/trips", {
            query
        });
    },
    getTrip (tripId) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].get(tripPath(tripId));
    },
    updateTrip (tripId, payload) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].put(tripPath(tripId), payload, {
            retry: false
        });
    },
    deleteTrip (tripId) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].delete(tripPath(tripId), {
            retry: false
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/services/api/aiApi.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "aiApi",
    ()=>aiApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
;
const AI_REQUEST_TIMEOUT_MS = 75_000;
const AI_GENERATION_RETRY = {
    attempts: 2,
    baseDelayMs: 1_000,
    maxDelayMs: 4_000,
    retryableMethods: [
        "POST"
    ],
    retryableStatuses: [
        408,
        429,
        500,
        502,
        503,
        504
    ],
    jitter: true
};
const aiApi = {
    generateTripPlan (payload) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/trips/generate", payload, {
            retry: AI_GENERATION_RETRY,
            timeoutMs: AI_REQUEST_TIMEOUT_MS
        });
    },
    regenerateDay (payload) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/trips/generate/day", payload, {
            retry: AI_GENERATION_RETRY,
            timeoutMs: AI_REQUEST_TIMEOUT_MS
        });
    },
    generatePackingList (payload) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post("/trips/generate/packing-list", payload, {
            retry: AI_GENERATION_RETRY,
            timeoutMs: AI_REQUEST_TIMEOUT_MS
        });
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/services/api/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$authApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/authApi.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$tripApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/tripApi.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$aiApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/aiApi.ts [app-client] (ecmascript)");
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/authStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAuthStore",
    ()=>useAuthStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/services/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$authApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/authApi.ts [app-client] (ecmascript)");
;
;
;
const useAuthStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        user: null,
        token: null,
        isHydrated: false,
        isAuthenticated: false,
        setHydrated: (isHydrated)=>set({
                isHydrated
            }),
        setSession: ({ user, token })=>{
            set({
                user,
                token,
                isAuthenticated: true
            });
        },
        clearSession: ()=>{
            set({
                user: null,
                token: null,
                isAuthenticated: false
            });
        },
        logout: (options)=>{
            set({
                user: null,
                token: null,
                isAuthenticated: false
            });
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$authApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].logout(options);
        }
    }), {
    name: "trao.auth.store",
    storage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createJSONStorage"])(()=>localStorage),
    partialize: (state)=>({
            user: state.user,
            token: state.token,
            isAuthenticated: state.isAuthenticated
        }),
    onRehydrateStorage: ()=>(state)=>{
            state?.setHydrated(true);
        }
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/tripStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useTripStore",
    ()=>useTripStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
const initialDraft = {
    destination: "",
    durationDays: 5,
    budgetTier: "standard",
    travelMonth: "",
    travelStyle: "balanced",
    interests: []
};
const useTripStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        currentTrip: null,
        trips: [],
        draft: initialDraft,
        isGenerating: false,
        isSaving: false,
        setTrips: (trips)=>set({
                trips
            }),
        setCurrentTrip: (trip)=>set({
                currentTrip: trip
            }),
        setDraft: (draft)=>set((state)=>({
                    draft: {
                        ...state.draft,
                        ...draft
                    }
                })),
        resetDraft: ()=>set({
                draft: initialDraft
            }),
        setGenerating: (isGenerating)=>set({
                isGenerating
            }),
        setSaving: (isSaving)=>set({
                isSaving
            }),
        replaceItineraryDay: (day)=>set((state)=>({
                    currentTrip: state.currentTrip ? {
                        ...state.currentTrip,
                        itinerary: state.currentTrip.itinerary.map((entry)=>entry.day === day.day ? day : entry).sort((a, b)=>a.day - b.day)
                    } : null
                }))
    }), {
    name: "trao.trip.store",
    storage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createJSONStorage"])(()=>localStorage),
    partialize: (state)=>({
            currentTrip: state.currentTrip,
            draft: state.draft
        })
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/chatStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useChatStore",
    ()=>useChatStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
const createId = ()=>typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const useChatStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        messages: [],
        activeConversationId: null,
        isStreaming: false,
        setActiveConversation: (activeConversationId)=>set({
                activeConversationId
            }),
        addMessage: (message)=>{
            const nextMessage = {
                ...message,
                id: createId(),
                createdAt: new Date().toISOString()
            };
            set((state)=>({
                    messages: [
                        ...state.messages,
                        nextMessage
                    ]
                }));
            return nextMessage;
        },
        updateMessage: (id, patch)=>set((state)=>({
                    messages: state.messages.map((message)=>message.id === id ? {
                            ...message,
                            ...patch
                        } : message)
                })),
        clearConversation: ()=>set({
                messages: []
            }),
        setStreaming: (isStreaming)=>set({
                isStreaming
            })
    }), {
    name: "trao.chat.store",
    storage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createJSONStorage"])(()=>localStorage),
    partialize: (state)=>({
            messages: state.messages,
            activeConversationId: state.activeConversationId
        })
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/uiStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useUiStore",
    ()=>useUiStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-client] (ecmascript)");
;
;
const useUiStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        sidebarOpen: true,
        mobileNavOpen: false,
        commandPaletteOpen: false,
        theme: "system",
        globalLoading: false,
        setSidebarOpen: (sidebarOpen)=>set({
                sidebarOpen
            }),
        setMobileNavOpen: (mobileNavOpen)=>set({
                mobileNavOpen
            }),
        setCommandPaletteOpen: (commandPaletteOpen)=>set({
                commandPaletteOpen
            }),
        setTheme: (theme)=>set({
                theme
            }),
        setGlobalLoading: (globalLoading)=>set({
                globalLoading
            })
    }), {
    name: "trao.ui.store",
    storage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createJSONStorage"])(()=>localStorage),
    partialize: (state)=>({
            sidebarOpen: state.sidebarOpen,
            theme: state.theme
        })
}));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/notificationStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useNotificationStore",
    ()=>useNotificationStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-client] (ecmascript)");
;
const createId = ()=>typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const useNotificationStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["create"])()((set)=>({
        notifications: [],
        addNotification: (notification)=>{
            const nextNotification = {
                ...notification,
                id: createId(),
                durationMs: notification.durationMs ?? 5_000
            };
            set((state)=>({
                    notifications: [
                        ...state.notifications,
                        nextNotification
                    ]
                }));
            return nextNotification;
        },
        removeNotification: (id)=>set((state)=>({
                    notifications: state.notifications.filter((notification)=>notification.id !== id)
                })),
        clearNotifications: ()=>set({
                notifications: []
            })
    }));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/index.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/authStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$tripStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/tripStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$chatStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/chatStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$uiStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/uiStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/notificationStore.ts [app-client] (ecmascript)");
;
;
;
;
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/providers/query-client-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AppQueryClientProvider",
    ()=>AppQueryClientProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tanstack$2f$query$2d$core$2f$build$2f$modern$2f$queryClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@tanstack/query-core/build/modern/queryClient.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@tanstack/react-query/build/modern/QueryClientProvider.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/services/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/store/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/notificationStore.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const createQueryClient = ()=>new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tanstack$2f$query$2d$core$2f$build$2f$modern$2f$queryClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["QueryClient"]({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                gcTime: 5 * 60_000,
                refetchOnWindowFocus: false,
                retry: (failureCount, error)=>{
                    if (error instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && error.status && error.status < 500) {
                        return false;
                    }
                    return failureCount < 2;
                }
            },
            mutations: {
                retry: false,
                onError: (error)=>{
                    const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotificationStore"].getState().addNotification({
                        type: "error",
                        title: "Request failed",
                        description: message
                    });
                }
            }
        }
    });
function AppQueryClientProvider({ children }) {
    _s();
    const [queryClient] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](createQueryClient);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tanstack$2f$react$2d$query$2f$build$2f$modern$2f$QueryClientProvider$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["QueryClientProvider"], {
        client: queryClient,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/providers/query-client-provider.tsx",
        lineNumber: 50,
        columnNumber: 5
    }, this);
}
_s(AppQueryClientProvider, "8wwU/q8EVh6cr0R0IXF0hGsLMag=");
_c = AppQueryClientProvider;
var _c;
__turbopack_context__.k.register(_c, "AppQueryClientProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn,
    "formatCompactNumber",
    ()=>formatCompactNumber,
    "formatCurrency",
    ()=>formatCurrency,
    "getInitials",
    ()=>getInitials
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-client] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
function formatCurrency(value, currency = "USD") {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0
    }).format(value);
}
function formatCompactNumber(value) {
    return new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(value);
}
function getInitials(name) {
    if (!name) {
        return "TA";
    }
    return name.split(" ").filter(Boolean).slice(0, 2).map((part)=>part[0]?.toUpperCase()).join("");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ui/button.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button,
    "buttonVariants",
    ()=>buttonVariants
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$slot$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-slot/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/class-variance-authority/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/utils.ts [app-client] (ecmascript)");
;
;
;
;
;
;
const buttonVariants = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cva"])("focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0", {
    variants: {
        variant: {
            default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
            secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
            outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
            ghost: "hover:bg-accent hover:text-accent-foreground",
            destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
            subtle: "bg-muted text-foreground hover:bg-muted/80"
        },
        size: {
            sm: "h-8 px-3",
            default: "h-10 px-4 py-2",
            lg: "h-11 px-6",
            icon: "h-10 w-10"
        }
    },
    defaultVariants: {
        variant: "default",
        size: "default"
    }
});
const Button = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["forwardRef"](_c = ({ className, variant, size, asChild = false, isLoading = false, disabled, children, ...props }, ref)=>{
    const classes = buttonVariants({
        variant,
        size,
        className
    });
    if (asChild) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$slot$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Slot"], {
            "aria-disabled": disabled || isLoading,
            className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])(classes),
            ref: ref,
            ...props,
            children: children
        }, void 0, false, {
            fileName: "[project]/src/components/ui/button.tsx",
            lineNumber: 62,
            columnNumber: 9
        }, ("TURBOPACK compile-time value", void 0));
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])(classes),
        disabled: disabled || isLoading,
        ref: ref,
        ...props,
        children: [
            isLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                className: "animate-spin",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/components/ui/button.tsx",
                lineNumber: 80,
                columnNumber: 22
            }, ("TURBOPACK compile-time value", void 0)) : null,
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ui/button.tsx",
        lineNumber: 74,
        columnNumber: 7
    }, ("TURBOPACK compile-time value", void 0));
});
_c1 = Button;
Button.displayName = "Button";
;
var _c, _c1;
__turbopack_context__.k.register(_c, "Button$React.forwardRef");
__turbopack_context__.k.register(_c1, "Button");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/providers/notification-toaster.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "NotificationToaster",
    ()=>NotificationToaster
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-alert.js [app-client] (ecmascript) <export default as AlertCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/info.js [app-client] (ecmascript) <export default as Info>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TriangleAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-client] (ecmascript) <export default as TriangleAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/utils.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/store/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/notificationStore.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
const icons = {
    success: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"],
    error: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__["AlertCircle"],
    warning: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__TriangleAlert$3e$__["TriangleAlert"],
    info: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$info$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Info$3e$__["Info"]
};
const toneClasses = {
    success: "border-success/30 bg-success/10 text-success",
    error: "border-destructive/30 bg-destructive/10 text-destructive",
    warning: "border-warning/30 bg-warning/10 text-warning",
    info: "border-primary/30 bg-primary/10 text-primary"
};
function NotificationToaster() {
    _s();
    const { notifications, removeNotification } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotificationStore"])();
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "NotificationToaster.useEffect": ()=>{
            notifications.forEach({
                "NotificationToaster.useEffect": (notification)=>{
                    const timeoutId = window.setTimeout({
                        "NotificationToaster.useEffect.timeoutId": ()=>{
                            removeNotification(notification.id);
                        }
                    }["NotificationToaster.useEffect.timeoutId"], notification.durationMs);
                    return ({
                        "NotificationToaster.useEffect": ()=>window.clearTimeout(timeoutId)
                    })["NotificationToaster.useEffect"];
                }
            }["NotificationToaster.useEffect"]);
        }
    }["NotificationToaster.useEffect"], [
        notifications,
        removeNotification
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "aria-live": "polite",
        className: "fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3",
        role: "status",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
            initial: false,
            children: notifications.map((notification)=>{
                const Icon = icons[notification.type];
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                    animate: {
                        opacity: 1,
                        y: 0,
                        scale: 1
                    },
                    className: "rounded-lg border bg-card p-4 text-card-foreground shadow-lg",
                    exit: {
                        opacity: 0,
                        y: -16,
                        scale: 0.98
                    },
                    initial: {
                        opacity: 0,
                        y: -16,
                        scale: 0.98
                    },
                    layout: true,
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border", toneClasses[notification.type]),
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/src/providers/notification-toaster.tsx",
                                    lineNumber: 64,
                                    columnNumber: 19
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/providers/notification-toaster.tsx",
                                lineNumber: 58,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-sm font-medium",
                                        children: notification.title
                                    }, void 0, false, {
                                        fileName: "[project]/src/providers/notification-toaster.tsx",
                                        lineNumber: 67,
                                        columnNumber: 19
                                    }, this),
                                    notification.description ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 text-sm text-muted-foreground",
                                        children: notification.description
                                    }, void 0, false, {
                                        fileName: "[project]/src/providers/notification-toaster.tsx",
                                        lineNumber: 69,
                                        columnNumber: 21
                                    }, this) : null
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/providers/notification-toaster.tsx",
                                lineNumber: 66,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                "aria-label": "Dismiss notification",
                                className: "-mr-2 -mt-2",
                                onClick: ()=>removeNotification(notification.id),
                                size: "icon",
                                type: "button",
                                variant: "ghost",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/src/providers/notification-toaster.tsx",
                                    lineNumber: 82,
                                    columnNumber: 19
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/providers/notification-toaster.tsx",
                                lineNumber: 74,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/providers/notification-toaster.tsx",
                        lineNumber: 57,
                        columnNumber: 15
                    }, this)
                }, notification.id, false, {
                    fileName: "[project]/src/providers/notification-toaster.tsx",
                    lineNumber: 49,
                    columnNumber: 13
                }, this);
            })
        }, void 0, false, {
            fileName: "[project]/src/providers/notification-toaster.tsx",
            lineNumber: 44,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/providers/notification-toaster.tsx",
        lineNumber: 39,
        columnNumber: 5
    }, this);
}
_s(NotificationToaster, "3CiKmOkr6ghGgQCiUFw70isnWGs=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotificationStore"]
    ];
});
_c = NotificationToaster;
var _c;
__turbopack_context__.k.register(_c, "NotificationToaster");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/providers/app-providers.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AppProviders",
    ()=>AppProviders
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$themes$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-themes/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/services/api/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/api/apiClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/store/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/authStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/notificationStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$providers$2f$query$2d$client$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/providers/query-client-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$providers$2f$notification$2d$toaster$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/providers/notification-toaster.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
function AppProviders({ children }) {
    _s();
    const clearSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuthStore"])({
        "AppProviders.useAuthStore[clearSession]": (state)=>state.clearSession
    }["AppProviders.useAuthStore[clearSession]"]);
    const addNotification = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotificationStore"])({
        "AppProviders.useNotificationStore[addNotification]": (state)=>state.addNotification
    }["AppProviders.useNotificationStore[addNotification]"]);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "AppProviders.useEffect": ()=>{
            const handleExpiredSession = {
                "AppProviders.useEffect.handleExpiredSession": ()=>{
                    clearSession();
                    addNotification({
                        type: "warning",
                        title: "Session expired",
                        description: "Please sign in again to continue planning."
                    });
                }
            }["AppProviders.useEffect.handleExpiredSession"];
            window.addEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AUTH_EXPIRED_EVENT"], handleExpiredSession);
            return ({
                "AppProviders.useEffect": ()=>{
                    window.removeEventListener(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$api$2f$apiClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AUTH_EXPIRED_EVENT"], handleExpiredSession);
                }
            })["AppProviders.useEffect"];
        }
    }["AppProviders.useEffect"], [
        addNotification,
        clearSession
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$themes$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ThemeProvider"], {
        attribute: "class",
        defaultTheme: "system",
        disableTransitionOnChange: true,
        enableSystem: true,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$providers$2f$query$2d$client$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AppQueryClientProvider"], {
            children: [
                children,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$providers$2f$notification$2d$toaster$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NotificationToaster"], {}, void 0, false, {
                    fileName: "[project]/src/providers/app-providers.tsx",
                    lineNumber: 41,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/providers/app-providers.tsx",
            lineNumber: 39,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/providers/app-providers.tsx",
        lineNumber: 33,
        columnNumber: 5
    }, this);
}
_s(AppProviders, "4Dhcj8tQPhxVm1f5DXeI//o4r5o=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$authStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuthStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$notificationStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useNotificationStore"]
    ];
});
_c = AppProviders;
var _c;
__turbopack_context__.k.register(_c, "AppProviders");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_01e_imp._.js.map