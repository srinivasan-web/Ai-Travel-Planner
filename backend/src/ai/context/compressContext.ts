type Primitive = string | number | boolean;
type ContextValue =
  | Primitive
  | Primitive[]
  | Record<string, unknown>
  | Record<string, unknown>[];

export type CompressedContext = Record<string, unknown>;

export interface CompressionReport<TContext extends object> {
  context: TContext;
  originalBytes: number;
  compressedBytes: number;
  reductionPercent: number;
}

const defaultAllowedKeys = [
  "destination",
  "days",
  "budgetTier",
  "interests",
  "currency",
  "pace",
  "month",
  "season",
  "weather",
  "activities",
  "travelers",
  "origin",
  "dietary",
  "accessibility"
] as const;

const blockedKeyPattern =
  /^(user|email|phone|name|avatar|password|token|created|updated|metadata|history|profile|session|auth)/i;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isEmpty = (value: unknown): boolean => {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (isRecord(value)) {
    return Object.keys(value).length === 0;
  }

  return false;
};

const dedupePrimitiveArray = (values: Primitive[]): Primitive[] => {
  const seen = new Set<string>();
  const deduped: Primitive[] = [];

  values.forEach((value) => {
    const key = String(value).trim().toLowerCase();

    if (!key || seen.has(key)) {
      return;
    }

    seen.add(key);
    deduped.push(value);
  });

  return deduped;
};

const compactValue = (value: unknown): ContextValue | undefined => {
  if (isEmpty(value)) {
    return undefined;
  }

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    const primitiveValues = value.filter(
      (entry): entry is Primitive =>
        typeof entry === "string" ||
        typeof entry === "number" ||
        typeof entry === "boolean"
    );

    if (primitiveValues.length === value.length) {
      const deduped = dedupePrimitiveArray(primitiveValues);

      return deduped.length > 0 ? deduped : undefined;
    }

    const records = value
      .filter(isRecord)
      .map((entry) => compressContext<Record<string, unknown>>(entry));

    return records.length > 0 ? records : undefined;
  }

  if (isRecord(value)) {
    const compressed = compressContext<Record<string, unknown>>(value);

    return Object.keys(compressed).length > 0 ? compressed : undefined;
  }

  return undefined;
};

export const compressContext = <TContext extends object>(
  input: Record<string, unknown>,
  allowedKeys: readonly string[] = defaultAllowedKeys
): TContext => {
  const allowed = new Set(allowedKeys);
  const compressed: Record<string, ContextValue> = {};

  allowedKeys.forEach((key) => {
    if (!allowed.has(key) || blockedKeyPattern.test(key)) {
      return;
    }

    const value = compactValue(input[key]);

    if (value !== undefined) {
      compressed[key] = value;
    }
  });

  return compressed as TContext;
};

export const compressContextWithReport = <TContext extends object>(
  input: Record<string, unknown>,
  allowedKeys: readonly string[] = defaultAllowedKeys
): CompressionReport<TContext> => {
  const originalBytes = JSON.stringify(input).length;
  const context = compressContext<TContext>(input, allowedKeys);
  const compressedBytes = JSON.stringify(context).length;
  const reductionPercent =
    originalBytes === 0
      ? 0
      : Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100));

  return {
    context,
    originalBytes,
    compressedBytes,
    reductionPercent
  };
};
