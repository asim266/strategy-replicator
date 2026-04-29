import StrategyForm from "@/components/StrategyForm";
import Link from "next/link";

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-16">
      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Strategy Replicator</h1>
        <p className="mt-2 text-zinc-400">
          Describe a trading strategy in plain English. Get a runnable Python backtest using free
          public OHLCV data (Yahoo Finance / Stooq).
        </p>
      </header>

      <div className="rounded-lg border border-amber-700/40 bg-amber-950/30 p-4 text-amber-200 text-sm mb-6">
        <strong>Use at your own risk.</strong> This is a public, open-source experiment. Generated
        code is unaudited. Not financial advice. We store no data — see{" "}
        <Link href="/privacy" className="underline">privacy</Link> and{" "}
        <Link href="/terms" className="underline">terms</Link>.
      </div>

      <StrategyForm />

      <footer className="mt-12 text-xs text-zinc-500 flex flex-wrap gap-4">
        <Link href="/privacy" className="hover:text-zinc-300">Privacy</Link>
        <Link href="/terms" className="hover:text-zinc-300">Terms</Link>
        <a
          href="https://github.com/asim266/strategy-replicator"
          className="hover:text-zinc-300"
          rel="noopener noreferrer"
          target="_blank"
        >
          GitHub
        </a>
      </footer>
    </main>
  );
}
