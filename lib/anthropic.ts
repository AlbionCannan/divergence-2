import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { WorldState } from "./types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// --- Structured output contract -------------------------------------------
// The model NEVER writes directly into WorldState. It returns JSON matching
// this schema; the route validates it with zod before merging anything in.
// If validation fails, we reject the response rather than guess at a repair —
// a malformed consequence chain is worse than no chain.

const interventionSchema = z.object({
  interpretedStatement: z.string(),
  newEvents: z.array(
    z.object({
      year: z.number().int(),
      title: z.string(),
      description: z.string(),
      confidence: z.enum(["high", "moderate", "low"]),
      affectedPolities: z.array(z.string()),
      causedBy: z.array(z.string()),
    })
  ),
  branches: z.array(
    z.object({
      label: z.string(),
      probability: z.number().min(0).max(1),
      summary: z.string(),
    })
  ),
});

export type InterventionResult = z.infer<typeof interventionSchema>;

const SYSTEM_PROMPT = `You are the causal-reasoning layer inside Divergence, a historical
counterfactual simulator. You are given the current world state (polities, rulers, prior
events) and a user's proposed historical intervention.

Your job has two steps:
1. Disambiguate the user's prompt into one precise, testable statement about what changes
   and when. Do not silently assume the friendliest interpretation — state exactly what you
   are assuming.
2. Propose a short chain of plausible downstream consequences (political, military, economic,
   dynastic), each with a confidence level, and a small set of branching possible futures with
   probabilities that sum to roughly 1.0.

Rules:
- Every event must reference which known polities it affects, using their existing ids.
- Do not invent people, states, or technologies that could not plausibly exist given the
  provided world state and year.
- Confidence should reflect real historical uncertainty: "high" means this follows almost
  mechanically from the intervention; "low" means it is one plausible path among several.
- Respond with ONLY a JSON object matching the required schema. No markdown, no prose,
  no commentary before or after the JSON.`;

export async function interpretIntervention(
  worldState: WorldState,
  scenarioContext: { divergenceYear: number; rawPrompt: string }
): Promise<InterventionResult> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: JSON.stringify({
          divergenceYear: scenarioContext.divergenceYear,
          userPrompt: scenarioContext.rawPrompt,
          currentWorldState: worldState,
        }),
      },
    ],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from model");
  }

  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  return interventionSchema.parse(parsed);
}
