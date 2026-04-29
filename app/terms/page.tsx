export const metadata = { title: "Terms — Strategy Replicator" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 prose prose-invert prose-zinc">
      <h1>Terms of Use</h1>

      <h2>Use at your own risk</h2>
      <p>
        Strategy Replicator is a free, public, open-source experiment. The software, the generated
        code, and any output are provided <strong>&ldquo;AS IS&rdquo; without warranty of any kind</strong>,
        express or implied, including but not limited to warranties of merchantability, fitness for
        a particular purpose, accuracy, or non-infringement.
      </p>

      <h2>Not financial advice</h2>
      <p>
        Nothing produced by this tool is investment, trading, or financial advice. Backtest results
        are historical simulations and do not predict future performance. Trading any market
        involves substantial risk of loss. <strong>You are solely responsible for any decisions
        made and actions taken with the generated code.</strong>
      </p>

      <h2>Generated code is unaudited</h2>
      <p>
        The output is produced by a large language model. It may contain bugs, look-ahead bias,
        survivorship bias, incorrect math, or fail in subtle ways. Review and test before using.
        Never run generated code with real funds without a thorough audit.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>You will not use this tool to break any law in your jurisdiction.</li>
        <li>You will not abuse the free tier (e.g. via VPNs or bots) — the tier exists for
          casual experimentation; bring your own key for heavier use.</li>
        <li>If you provide your own API key, you are responsible for its security and for any
          charges your provider bills you.</li>
        <li>You will respect the terms of service of upstream providers (Google, Anthropic, OpenAI)
          and data sources (Yahoo Finance, Stooq).</li>
      </ul>

      <h2>Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, the authors and contributors of this project shall
        not be liable for any damages — direct, indirect, incidental, consequential, or otherwise —
        arising from your use of, or inability to use, this software, including but not limited to
        trading losses, missed opportunities, data loss, or service interruptions.
      </p>

      <h2>No service-level guarantee</h2>
      <p>
        The hosted instance may go offline, change behavior, or be discontinued at any time without
        notice. The free tier may be reduced, modified, or removed.
      </p>

      <h2>License</h2>
      <p>
        The source code is released under the MIT License — see the LICENSE file in the GitHub
        repository.
      </p>

      <h2>Changes</h2>
      <p>
        These terms may change. Continued use after changes constitutes acceptance. Track changes
        via the GitHub repo&apos;s commit history.
      </p>
    </main>
  );
}
