"use client";

import { useState } from "react";

type Mode = "default" | "byok";
type ByokProvider = "anthropic" | "openai";

interface ApiSuccess {
  code: string;
  provider: string;
  model: string;
  mode: "default" | "byok";
  rate?: { remaining: number; limit: number; resetAt: number };
}

const EXAMPLE = `Buy gold (GC=F) when its 50-day SMA crosses above the 200-day SMA. Sell when it crosses below. Backtest from 2010 to today. Long-only, full notional.`;

export default function StrategyForm() {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<Mode>("default");
  const [provider, setProvider] = useState<ByokProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiSuccess | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const payload: Record<string, unknown> = { prompt, mode };
    if (mode === "byok") {
      payload.byok = { provider, apiKey, ...(model ? { model } : {}) };
    }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? `Request failed (${res.status})`);
      } else {
        setResult(data as ApiSuccess);
        // Wipe BYOK key from local state after a successful request to reduce
        // accidental leakage via the UI. User can re-enter for next run.
        if (mode === "byok") setApiKey("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "request failed");
    } finally {
      setLoading(false);
    }
  }

  function copyCode() {
    if (result?.code) navigator.clipboard.writeText(result.code);
  }

  function downloadCode() {
    if (!result?.code) return;
    const blob = new Blob([result.code], { type: "text/x-python" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "strategy.py";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="text-sm text-zinc-300">Strategy description</span>
        <textarea
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={EXAMPLE}
          className="mt-1 w-full rounded-md bg-zinc-900 border border-zinc-800 p-3 text-sm focus:border-zinc-600 focus:outline-none"
        />
        <span className="text-xs text-zinc-500">{prompt.length}/4000</span>
      </label>

      <fieldset className="rounded-md border border-zinc-800 p-4">
        <legend className="text-sm text-zinc-300 px-1">Mode</legend>
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              value="default"
              checked={mode === "default"}
              onChange={() => setMode("default")}
              className="mt-1"
            />
            <span className="text-sm">
              <span className="font-medium">Free tier</span>
              <span className="block text-xs text-zinc-400">Gemini 2.5 Flash · 2 requests/day per IP</span>
            </span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              value="byok"
              checked={mode === "byok"}
              onChange={() => setMode("byok")}
              className="mt-1"
            />
            <span className="text-sm">
              <span className="font-medium">Bring your own key</span>
              <span className="block text-xs text-zinc-400">Claude or OpenAI · unlimited (your account)</span>
            </span>
          </label>
        </div>

        {mode === "byok" && (
          <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
            <div className="text-xs text-amber-300/90">
              Your key is sent over HTTPS, used for this request only, and never stored or logged.
              See <a href="/privacy" className="underline">privacy</a>.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-zinc-300">Provider</span>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as ByokProvider)}
                  className="mt-1 w-full rounded-md bg-zinc-900 border border-zinc-800 p-2 text-sm"
                >
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="openai">OpenAI (ChatGPT)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-zinc-300">Model (optional)</span>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={provider === "anthropic" ? "claude-opus-4-7" : "gpt-4o"}
                  className="mt-1 w-full rounded-md bg-zinc-900 border border-zinc-800 p-2 text-sm"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs text-zinc-300">API key</span>
              <input
                type="password"
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required={mode === "byok"}
                className="mt-1 w-full rounded-md bg-zinc-900 border border-zinc-800 p-2 text-sm font-mono"
              />
            </label>
          </div>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={loading || prompt.trim().length < 10 || (mode === "byok" && !apiKey)}
        className="rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium"
      >
        {loading ? "Generating…" : "Generate backtest code"}
      </button>

      {error && (
        <div className="rounded-md border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">{error}</div>
      )}

      {result && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <div>
              <span className="text-zinc-500">Provider:</span> {result.provider} · {result.model} ·{" "}
              {result.mode === "byok" ? "your key" : "free tier"}
              {result.rate && (
                <>
                  {" · "}remaining today: {result.rate.remaining}/{result.rate.limit}
                </>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyCode}
                className="rounded-md border border-zinc-700 hover:bg-zinc-800 px-3 py-1"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={downloadCode}
                className="rounded-md border border-zinc-700 hover:bg-zinc-800 px-3 py-1"
              >
                Download .py
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-md border border-zinc-800 bg-zinc-900 p-4 text-xs leading-relaxed">
            <code>{result.code}</code>
          </pre>
          <div className="text-xs text-zinc-500">
            Run locally:{" "}
            <code className="rounded bg-zinc-800 px-1">pip install yfinance pandas-datareader pandas numpy matplotlib vectorbt</code>{" "}
            then <code className="rounded bg-zinc-800 px-1">python strategy.py</code>
          </div>
        </section>
      )}
    </form>
  );
}
