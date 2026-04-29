export const MAX_PROMPT_CHARS = 4000;
export const MAX_KEY_LEN = 512;

export function validatePrompt(prompt: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof prompt !== "string") return { ok: false, error: "prompt must be a string" };
  const trimmed = prompt.trim();
  if (trimmed.length < 10) return { ok: false, error: "prompt too short (min 10 chars)" };
  if (trimmed.length > MAX_PROMPT_CHARS) return { ok: false, error: `prompt too long (max ${MAX_PROMPT_CHARS} chars)` };
  return { ok: true, value: trimmed };
}

export function validateKey(key: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof key !== "string") return { ok: false, error: "key must be a string" };
  if (key.length < 8 || key.length > MAX_KEY_LEN) return { ok: false, error: "key length invalid" };
  if (!/^[A-Za-z0-9_\-.]+$/.test(key)) return { ok: false, error: "key contains invalid characters" };
  return { ok: true, value: key };
}

/**
 * Strip the model's response of markdown code fences (LLMs often add them
 * even when told not to). Returns plain Python source.
 */
export function stripCodeFences(text: string): string {
  let s = text.trim();
  s = s.replace(/^```(?:python|py)?\n?/i, "");
  s = s.replace(/\n?```\s*$/i, "");
  return s.trim();
}
