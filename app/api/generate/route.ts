import { NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/prompts";
import {
  getAdapterFromBYOK,
  getDefaultAdapter,
  isValidProvider,
} from "@/lib/llm";
import { checkRateLimit, getClientIp, rateLimitConfigured } from "@/lib/ratelimit";
import { stripCodeFences, validateKey, validatePrompt } from "@/lib/sanitize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return json(415, { error: "expected application/json" });
  }

  const lenHeader = req.headers.get("content-length");
  if (lenHeader && Number(lenHeader) > MAX_BODY_BYTES) {
    return json(413, { error: "body too large" });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "invalid JSON" });
  }
  if (!body || typeof body !== "object") return json(400, { error: "invalid body" });

  const { prompt, mode, byok } = body as {
    prompt?: unknown;
    mode?: unknown;
    byok?: { provider?: unknown; apiKey?: unknown; model?: unknown };
  };

  const promptCheck = validatePrompt(prompt);
  if (!promptCheck.ok) return json(400, { error: promptCheck.error });

  const useByok = mode === "byok";

  try {
    const adapter = useByok ? buildByokAdapter(byok) : await ensureDefaultAccess(req);
    if ("errorResponse" in adapter) return adapter.errorResponse;

    const ac = new AbortController();
    const timeout = setTimeout(() => ac.abort(), 60_000);
    let result;
    try {
      result = await adapter.adapter.generate({
        system: SYSTEM_PROMPT,
        user: buildUserPrompt(promptCheck.value),
        signal: ac.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    return json(
      200,
      {
        code: stripCodeFences(result.text),
        provider: result.provider,
        model: result.model,
        mode: useByok ? "byok" : "default",
        ...("rate" in adapter ? { rate: adapter.rate } : {}),
      },
      adapter.headers,
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    return json(502, { error: "upstream LLM error", detail: msg.slice(0, 200) });
  }
}

type BuildResult =
  | { adapter: ReturnType<typeof getAdapterFromBYOK>; headers?: Record<string, string>; rate?: never }
  | {
      adapter: NonNullable<ReturnType<typeof getDefaultAdapter>>;
      headers: Record<string, string>;
      rate: { remaining: number; limit: number; resetAt: number };
    }
  | { errorResponse: NextResponse };

function buildByokAdapter(byok?: {
  provider?: unknown;
  apiKey?: unknown;
  model?: unknown;
}): BuildResult {
  if (!byok) return { errorResponse: json(400, { error: "byok required when mode=byok" }) };
  const { provider, apiKey, model } = byok;
  if (!isValidProvider(provider) || provider === "gemini") {
    return { errorResponse: json(400, { error: "byok provider must be 'anthropic' or 'openai'" }) };
  }
  const keyCheck = validateKey(apiKey);
  if (!keyCheck.ok) return { errorResponse: json(400, { error: keyCheck.error }) };
  const safeModel = typeof model === "string" && model.length <= 64 ? model : undefined;
  return {
    adapter: getAdapterFromBYOK({ provider, apiKey: keyCheck.value, model: safeModel }),
  };
}

async function ensureDefaultAccess(req: Request): Promise<BuildResult> {
  const adapter = getDefaultAdapter();
  if (!adapter) {
    return {
      errorResponse: json(503, {
        error: "Default key not configured. Use BYOK (your own Claude or OpenAI key).",
      }),
    };
  }
  if (!rateLimitConfigured) {
    return {
      errorResponse: json(503, {
        error: "Rate limiter not configured on server. Default tier disabled. Use BYOK.",
      }),
    };
  }
  const ip = getClientIp(req);
  const quota = Number(process.env.DEFAULT_DAILY_QUOTA ?? 2);
  const rl = await checkRateLimit(ip, quota);
  const headers = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(Math.floor(rl.resetAt / 1000)),
  };
  if (!rl.allowed) {
    return {
      errorResponse: json(
        429,
        {
          error: `Daily free quota of ${rl.limit} reached. Bring your own Claude or OpenAI key for unlimited use.`,
          resetAt: rl.resetAt,
        },
        headers,
      ),
    };
  }
  return {
    adapter,
    headers,
    rate: { remaining: rl.remaining, limit: rl.limit, resetAt: rl.resetAt },
  };
}

function json(status: number, body: unknown, headers?: Record<string, string>): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { "cache-control": "no-store", ...headers },
  });
}
