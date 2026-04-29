export type Provider = "gemini" | "anthropic" | "openai";

export interface GenerateInput {
  system: string;
  user: string;
  signal?: AbortSignal;
}

export interface GenerateOutput {
  text: string;
  provider: Provider;
  model: string;
}

export interface LLMAdapter {
  provider: Provider;
  generate(input: GenerateInput): Promise<GenerateOutput>;
}
