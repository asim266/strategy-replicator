export const metadata = { title: "Privacy — Strategy Replicator" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 prose prose-invert prose-zinc">
      <h1>Privacy</h1>
      <p>
        Strategy Replicator is a public, open-source project. It is operated on a best-effort basis
        with no guarantee of uptime, accuracy, or fitness for any purpose.
      </p>

      <h2>What we do not store</h2>
      <ul>
        <li>We do not store your prompts or the generated code.</li>
        <li>We do not store your API keys (BYOK keys are passed through and discarded).</li>
        <li>We do not run analytics, tracking pixels, ads, or third-party JavaScript.</li>
        <li>We do not log request bodies.</li>
        <li>We do not maintain user accounts.</li>
      </ul>

      <h2>What we temporarily store (and only for rate limiting)</h2>
      <p>
        To enforce the 2-requests-per-day quota on the free Gemini tier, the server takes your IP
        address, hashes it with SHA-256 plus a daily-rotating secret salt, truncates the hash, and
        stores only that hash in a Redis counter that auto-expires after 24 hours.
      </p>
      <ul>
        <li>The hash cannot be reversed to your IP.</li>
        <li>Because the salt rotates daily, hashes from one day cannot be linked to another day.</li>
        <li>The counter is destroyed after 24 hours by Redis TTL.</li>
        <li>BYOK requests bypass this entirely — no counter is incremented.</li>
      </ul>

      <h2>Your API keys (BYOK)</h2>
      <p>
        When you choose &ldquo;Bring your own key&rdquo;, your key travels over HTTPS from your
        browser to our server, is forwarded once to the upstream provider (Anthropic or OpenAI),
        and is then discarded from process memory. It is never written to disk, never logged, and
        never shared with any third party other than the upstream provider you selected.
      </p>

      <h2>Upstream providers</h2>
      <p>
        When you generate code, your prompt is sent to one of: Google (Gemini), Anthropic (Claude),
        or OpenAI. Their privacy policies govern how they handle that data. We do not control them.
      </p>

      <h2>Source code</h2>
      <p>
        The full source is on GitHub. You can audit and self-host it. If anything in this policy
        does not match the code, the code is the source of truth — please open an issue.
      </p>

      <h2>Contact</h2>
      <p>Open a GitHub issue if you have privacy questions or concerns.</p>
    </main>
  );
}
