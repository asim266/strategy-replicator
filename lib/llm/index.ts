import { createGeminiAdapter } from "./gemini";
import { createAnthropicAdapter } from "./anthropic";
import { createOpenAIAdapter } from "./openai";
import type { LLMAdapter, Provider } from "./types";

export type { LLMAdapter, Provider } from "./types";

export interface BYOK {
  provider: "anthropic" | "openai";
  apiKey: string;
  model?: string;
}

export function getAdapterFromBYOK({ provider, apiKey, model }: BYOK): LLMAdapter {
  if (provider === "anthropic") return createAnthropicAdapter(apiKey, model);
  if (provider === "openai") return createOpenAIAdapter(apiKey, model);
  throw new Error(`Unsupported BYOK provider: ${provider satisfies never}`);
}

export function getDefaultAdapter(): LLMAdapter | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return createGeminiAdapter(key);
}

export function isValidProvider(p: unknown): p is Provider {
  return p === "gemini" || p === "anthropic" || p === "openai";
}
