"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { WebsiteCard } from "../../components/WebsiteCard";
import { fetchOverview } from "../../lib/api";
import { WebsiteOverview } from "../../lib/types";

export default function DashboardPage() {
  const [items, setItems] = useState<WebsiteOverview[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await fetchOverview();
        if (!cancelled) {
          setItems(result.data ?? []);
          setEmail(result.email ?? "");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => {
    const websites = items.length;
    const regions = items.reduce((sum, site) => sum + site.regions.length, 0);
    const down = items.reduce(
      (sum, site) => sum + site.regions.filter((region) => region.status === "down").length,
      0,
    );
    return { websites, regions, down };
  }, [items]);

  return (
    <section className="dashboard-wrap">
      <div className="hero-panel compact reveal delay-1">
        <p className="eyebrow">Dashboard</p>
        <h1>Monitoring Overview</h1>
        <p className="muted">{email ? `Signed in as ${email}` : "Live health snapshot from your backend"}</p>
      </div>

      <div className="stats-grid">
        <article className="reveal delay-2">
          <h3>{totals.websites}</h3>
          <p>Websites</p>
        </article>
        <article className="reveal delay-3">
          <h3>{totals.regions}</h3>
          <p>Region statuses</p>
        </article>
        <article className="reveal delay-4">
          <h3>{totals.down}</h3>
          <p>Down checks</p>
        </article>
      </div>

      {loading ? <p className="muted">Loading websites...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      <div className="website-grid">
        {items.map((website) => (
          <Link key={website.id} href={`/dashboard/${website.id}`} className="card-link">
            <WebsiteCard website={website} />
          </Link>
        ))}
      </div>
      {!loading && !items.length && !error ? <p className="muted">No websites found.</p> : null}
    </section>
  );
}
