# AI Core Architecture

This module keeps AI behavior small, typed, and replaceable.

## Folder Responsibilities

- `agents/`: Agent definitions. Each agent owns one job, a token budget, a prompt builder, a structured-output JSON schema, and a Zod validator.
- `prompts/`: Reusable prompt template engine and compact task templates. Prompts stay parameterized and avoid repeated instructions.
- `context/`: Context engineering and compression. User requests are normalized, deduplicated, stripped of PII/metadata, and reduced before entering prompts.
- `validators/`: Response validation helpers. AI output is rejected unless it matches the expected Zod schema.
- `parsers/`: JSON extraction/parsing utilities for provider responses and recovery paths.
- `orchestrator/`: Agent routing, context sharing, aggregation, retry hooks, and cost optimization. It calls only the agents required by the user flow.
- `memory/`: Request-scoped AI memory for sharing sanitized context and intermediate outputs between agents.
- `schemas/`: Schema-first contracts for trip, budget, hotel, packing, and risk outputs.

## Production Strategy

- Send compressed current context only.
- Use JSON schemas with structured model output.
- Validate every response with Zod before trusting it.
- Route agents on demand: trip creation uses travel, budget, and hotel agents; packing and risk run only when requested.
- Keep prompts short and stable so responses are fast, cheaper, and easier to test.

## Phase 14-15: Context Engineering And Compression

`context/travelContextBuilder.ts` turns a noisy user request into a compact AI context:

```json
{
  "destination": "Tokyo",
  "days": 5,
  "budgetTier": "standard",
  "interests": ["food", "culture"]
}
```

It normalizes destination, budget aliases, interests, dates, travelers, and preferences. It also removes blank values, duplicate list items, prompt-injection phrases, metadata, user identity fields, and unrelated profile/history data.

`context/compressContext.ts` is the token-reduction gate. It keeps only AI-relevant keys such as destination, days, budget tier, interests, weather, activities, season, and accessibility needs. This keeps prompts small and avoids sending user profile data, emails, auth data, timestamps, or trip history.

## Phase 16: Schema-First Reliability

The schemas in `schemas/` define the expected response shape before the model is called:

- `trip.schema.ts`: day itinerary with morning, afternoon, evening, and cost estimates.
- `budget.schema.ts`: flights, hotels, food, transport, activities, and total.
- `hotel.schema.ts`: budget, mid, and luxury hotel recommendations.
- `packing.schema.ts`: documents, clothing, gear, electronics, and medical items.
- `risk.schema.ts`: weather, crowd, budget, safety, score, and recommendations.

Schema-first AI design improves reliability because the model receives an exact output contract, Gemini receives a structured JSON schema, and the backend rejects invalid responses with Zod before data reaches the application.

## Phase 17-22: Agents

Each file in `agents/` owns one job:

- Travel Agent: itinerary only, target prompt under 700 tokens.
- Budget Agent: budget estimate only, target prompt under 300 tokens.
- Hotel Agent: hotel recommendations only, target prompt under 300 tokens.
- Packing Agent: packing checklist only, target prompt under 300 tokens.
- Risk Agent: travel risk analysis only, target prompt under 300 tokens.

Each agent exports its prompt builder, JSON schema, Zod validator, max output tokens, and token budget.

## Phase 23-24: Orchestration And Validation

`orchestrator/aiOrchestrator.ts` routes agents by workflow:

- `createTrip`: Travel Agent, Budget Agent, Hotel Agent.
- `packing`: Packing Agent only.
- `risk`: Risk Agent only.

The orchestrator shares one sanitized context through request memory, runs required create-trip agents in parallel, aggregates their outputs into the existing trip draft shape, validates the final trip payload, and retries once with a compact repair prompt if an agent returns invalid JSON.

## Phase 25: Token Optimization

The AI core avoids sending:

- Full user profiles.
- Emails, names, auth tokens, or timestamps.
- Entire trip history.
- Large repeated prompt instructions.
- Agents that are not needed for the current workflow.

The AI core sends:

- Current compressed context only.
- Short parameterized prompt templates.
- JSON schema constraints.
- On-demand agent calls.
- Validated structured outputs.

Targets:

- Travel Agent: `<700` prompt tokens.
- Budget Agent: `<300` prompt tokens.
- Hotel Agent: `<300` prompt tokens.
- Packing Agent: `<300` prompt tokens.
- Risk Agent: `<300` prompt tokens.
