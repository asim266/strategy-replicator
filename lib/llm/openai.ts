import type { LLMAdapter, GenerateInput, GenerateOutput } from "./types";

const DEFAULT_MODEL = "gpt-4o";
const ENDPOINT = "https://api.openai.com/v1/chat/completions";

export function createOpenAIAdapter(apiKey: string, model = DEFAULT_MODEL): LLMAdapter {
  if (!apiKey) throw new Error("OpenAI key missing");
  return {
    provider: "openai",
    async generate({ system, user, signal }: GenerateInput): Promise<GenerateOutput> {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        signal,
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 8192,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`OpenAI ${res.status}: ${t.slice(0, 300)}`);
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = data.choices?.[0]?.message?.content ?? "";
      if (!text) throw new Error("OpenAI returned empty response");
      return { text, provider: "openai", model };
    },
  };
}
