import type { LLMAdapter, GenerateInput, GenerateOutput } from "./types";

const DEFAULT_MODEL = "claude-opus-4-7";
const ENDPOINT = "https://api.anthropic.com/v1/messages";

export function createAnthropicAdapter(apiKey: string, model = DEFAULT_MODEL): LLMAdapter {
  if (!apiKey) throw new Error("Anthropic key missing");
  return {
    provider: "anthropic",
    async generate({ system, user, signal }: GenerateInput): Promise<GenerateOutput> {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        signal,
        body: JSON.stringify({
          model,
          max_tokens: 8192,
          temperature: 0.2,
          system,
          messages: [{ role: "user", content: user }],
        }),
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`Anthropic ${res.status}: ${t.slice(0, 300)}`);
      }
      const data = (await res.json()) as {
        content?: { type: string; text?: string }[];
      };
      const text = (data.content ?? [])
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("");
      if (!text) throw new Error("Anthropic returned empty response");
      return { text, provider: "anthropic", model };
    },
  };
}
