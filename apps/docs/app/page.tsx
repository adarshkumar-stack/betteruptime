import Link from "next/link";

export default function Home() {
  return (
    <section className="landing-wrap">
      <div className="hero-panel reveal delay-1">
        <p className="eyebrow">Monitoring Platform</p>
        <h1>Observe uptime across regions with clear signal, not noise.</h1>
        <p className="muted">
          PulseBoard is a focused frontend for your Better Uptime backend, designed for quick triage and clear status
          storytelling.
        </p>
        <div className="hero-actions">
          <Link href="/auth" className="cta">
            Start Monitoring
          </Link>
          <Link href="/dashboard" className="ghost">
            Open Dashboard
          </Link>
        </div>
      </div>

      <div className="feature-grid">
        <article className="reveal delay-2">
          <h3>Fast Incident Glance</h3>
          <p>See website health and degraded regions quickly from one operational dashboard.</p>
        </article>
        <article className="reveal delay-3">
          <h3>Route-Aligned API Wiring</h3>
          <p>Connected to your current backend routes and JSON contracts for auth and monitor data.</p>
        </article>
        <article className="reveal delay-4">
          <h3>Regional Drilldowns</h3>
          <p>Open single-website pages to inspect recent ticks and response-time behavior per region.</p>
        </article>
      </div>
    </section>
  );
}
