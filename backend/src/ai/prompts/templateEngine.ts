type PromptPrimitive = string | number | boolean;
type PromptValue =
  | PromptPrimitive
  | PromptPrimitive[]
  | Record<string, unknown>
  | Record<string, unknown>[];

export interface PromptTemplateInput {
  task: string;
  context: Record<string, PromptValue | undefined>;
  rules: readonly string[];
  output: string;
}

const removeEmpty = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    const entries = value
      .map(removeEmpty)
      .filter((entry) => entry !== undefined && entry !== "");

    return entries.length > 0 ? entries : undefined;
  }

  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value)
      .map(([key, entry]) => [key, removeEmpty(entry)] as const)
      .filter(([, entry]) => entry !== undefined && entry !== "");

    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    return trimmed ? trimmed : undefined;
  }

  return value ?? undefined;
};

export const compactJson = (value: Record<string, unknown>): string =>
  JSON.stringify(removeEmpty(value) ?? {});

export const pickPromptContext = <TContext extends object>(
  context: TContext,
  keys: readonly (keyof TContext)[]
): Record<string, PromptValue | undefined> =>
  keys.reduce<Record<string, PromptValue | undefined>>((result, key) => {
    const value = context[key] as unknown;

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      Array.isArray(value) ||
      (typeof value === "object" && value !== null)
    ) {
      result[String(key)] = value as PromptValue;
    }

    return result;
  }, {});

export const renderPromptTemplate = ({
  task,
  context,
  rules,
  output
}: PromptTemplateInput): string =>
  [
    `Task:${task}`,
    `Ctx:${compactJson(context)}`,
    `Rules:${rules.join(";")}`,
    `JSON:${output}`
  ].join("\n");
