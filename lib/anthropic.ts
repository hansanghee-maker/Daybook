import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY가 설정되지 않았어요. .env.local.example을 참고해 .env.local을 만들어주세요."
    );
  }
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

// Sonnet 5 over Opus 4.8: this task is short, well-specified bilingual phrase
// generation, not deep reasoning — Sonnet 5 gives comparable quality here at
// roughly 1/3 to 1/2 the cost (and is at introductory pricing through 2026-08-31).
export const GENERATION_MODEL = "claude-sonnet-5";
