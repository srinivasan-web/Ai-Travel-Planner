import type { AgentId } from "../agents";
import type { AiTravelContext } from "../context/travelContextBuilder";

export interface AgentRunRecord<TOutput = unknown> {
  agentId: AgentId;
  output: TOutput;
  promptBytes: number;
  outputBytes: number;
}

export class AiRequestMemory {
  private readonly outputs = new Map<AgentId, AgentRunRecord>();

  constructor(readonly context: AiTravelContext, readonly fingerprint: string) {}

  remember<TOutput>(
    agentId: AgentId,
    output: TOutput,
    prompt: string
  ): AgentRunRecord<TOutput> {
    const record: AgentRunRecord<TOutput> = {
      agentId,
      output,
      promptBytes: Buffer.byteLength(prompt, "utf8"),
      outputBytes: Buffer.byteLength(JSON.stringify(output), "utf8")
    };

    this.outputs.set(agentId, record);

    return record;
  }

  read<TOutput>(agentId: AgentId): TOutput | undefined {
    return this.outputs.get(agentId)?.output as TOutput | undefined;
  }

  has(agentId: AgentId): boolean {
    return this.outputs.has(agentId);
  }

  records(): AgentRunRecord[] {
    return Array.from(this.outputs.values());
  }
}
