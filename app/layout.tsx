import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Strategy Replicator — English to Python backtest",
  description:
    "Describe a trading strategy in plain English. Get a runnable Python backtest using free public OHLCV data. No data stored. Use at your own risk.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-zinc-100 min-h-screen antialiased">{children}</body>
    </html>
  );
}
