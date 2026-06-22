import type { JsonSchema } from "../schemas";

export type AgentId = "travel" | "budget" | "hotel" | "packing" | "risk";

export interface AiAgent<TContext, TOutput> {
  id: AgentId;
  name: string;
  tokenBudget: number;
  maxOutputTokens: number;
  jsonSchema: JsonSchema;
  buildPrompt(context: TContext): string;
  validate(payload: unknown): TOutput;
}

export interface AiProviderRequest {
  agentId: AgentId;
  prompt: string;
  schema: JsonSchema;
  maxOutputTokens: number;
}

export interface AiProvider {
  generateJson(request: AiProviderRequest): Promise<unknown>;
}
