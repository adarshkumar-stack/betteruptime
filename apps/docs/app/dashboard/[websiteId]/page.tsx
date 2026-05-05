"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fetchWebsiteMonitor } from "../../../lib/api";
import { MonitorRegion } from "../../../lib/types";

export default function WebsiteDetailPage() {
  const params = useParams<{ websiteId: string }>();
  const websiteId = params.websiteId;
  const [regions, setRegions] = useState<MonitorRegion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchWebsiteMonitor(websiteId);
        if (!cancelled) {
          setRegions(data.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load website data");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    if (websiteId) {
      load();
    }
    return () => {
      cancelled = true;
    };
  }, [websiteId]);

  const summary = useMemo(() => {
    const flat = regions.flatMap((region) => region.ticks);
    const down = flat.filter((tick) => tick.status === "down").length;
    const avg = flat.length
      ? Math.round(flat.reduce((sum, tick) => sum + Number(tick.response_time_ms || 0), 0) / flat.length)
      : 0;
    return { down, avg };
  }, [regions]);

  return (
    <section className="dashboard-wrap">
      <div className="hero-panel compact reveal delay-1">
        <p className="eyebrow">Website Overview</p>
        <h1>Website ID: {websiteId}</h1>
        <p className="muted">Recent checks grouped by region from `/api/user/monitor`.</p>
      </div>

      <div className="stats-grid">
        <article className="reveal delay-2">
          <h3>{regions.length}</h3>
          <p>Regions</p>
        </article>
        <article className="reveal delay-3">
          <h3>{summary.down}</h3>
          <p>Down events</p>
        </article>
        <article className="reveal delay-4">
          <h3>{summary.avg} ms</h3>
          <p>Avg response</p>
        </article>
      </div>

      <Link href="/dashboard" className="cta small">
        Back to dashboard
      </Link>

      {loading ? <p className="muted">Loading region ticks...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      <div className="region-list">
        {regions.map((region) => (
          <article className="region-card reveal" key={region.region_id}>
            <h3>{region.region_name}</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Response</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {region.ticks.map((tick, idx) => (
                    <tr key={`${region.region_id}-${idx}`}>
                      <td>
                        <span className={`chip ${String(tick.status).toLowerCase()}`}>{tick.status}</span>
                      </td>
                      <td>{tick.response_time_ms} ms</td>
                      <td>{new Date(tick.time).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>

      {!loading && !regions.length && !error ? <p className="muted">No monitor ticks returned.</p> : null}
    </section>
  );
}
