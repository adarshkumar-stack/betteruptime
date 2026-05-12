"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import AppNav from "@/components/AppNav";
import { getMonitorData } from "@/lib/api";
import type { RegionTicks } from "@/lib/types";

function statusClass(status?: string) {
  if (status === "up") return "bg-emerald-50 text-emerald-700";
  if (status === "down") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-700";
}

function MonitorContent() {
  const params = useParams<{ websiteId: string }>();
  const searchParams = useSearchParams();
  const websiteUrl = searchParams.get("url") || "Selected website";
  const [regions, setRegions] = useState<RegionTicks[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setIsLoading(true);
    setMessage("");
    try {
      const result = await getMonitorData(params.websiteId);
      setRegions(result.data || []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load website data");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [params.websiteId]);

  const latestTicks = useMemo(
    () =>
      regions
        .map((region) => ({ region, tick: region.ticks[0] }))
        .filter((entry) => entry.tick),
    [regions],
  );
  const upCount = latestTicks.filter((entry) => entry.tick.status === "up").length;
  const downCount = latestTicks.filter((entry) => entry.tick.status === "down").length;

  return (
    <main className="min-h-screen bg-[#f7faf9] text-slate-950">
      <AppNav />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <Link className="text-sm font-semibold text-teal-700 hover:text-teal-900" href="/dashboard">
            Back to dashboard
          </Link>
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                Website monitor
              </p>
              <h1 className="mt-2 truncate text-3xl font-bold sm:text-4xl">{websiteUrl}</h1>
            </div>
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
              onClick={loadData}
              type="button"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Regions</p>
            <p className="mt-2 text-3xl font-bold">{regions.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Up</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{upCount}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Down</p>
            <p className="mt-2 text-3xl font-bold text-red-700">{downCount}</p>
          </div>
        </div>

        {message ? (
          <p className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {message}
          </p>
        ) : null}

        {isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading monitor data...
          </div>
        ) : regions.length ? (
          <div className="grid gap-4">
            {regions.map((region) => {
              const latest = region.ticks[0];
              return (
                <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" key={region.region_id}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold">{region.region_name}</h2>
                      <p className="text-sm text-slate-500">{region.ticks.length} recent checks</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(latest?.status)}`}>
                      {latest?.status || "pending"}
                    </span>
                  </div>
                  {region.ticks.length ? (
                    <div className="overflow-hidden rounded-md border border-slate-100">
                      {region.ticks.map((tick, index) => (
                        <div className="grid gap-2 border-b border-slate-100 px-3 py-3 text-sm last:border-b-0 sm:grid-cols-[0.6fr_0.6fr_1fr]" key={`${tick.time}-${index}`}>
                          <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(tick.status)}`}>
                            {tick.status}
                          </span>
                          <span className="font-mono text-slate-700">{tick.response_time_ms} ms</span>
                          <span className="text-slate-500">{new Date(tick.time).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-md border border-slate-100 bg-slate-50 px-3 py-3 text-sm text-slate-500">
                      No checks stored for this region yet.
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">No monitor data yet</h2>
            <p className="mt-2 text-sm text-slate-500">
              The website exists, but there are no saved ticks to show.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default function WebsiteMonitorPage() {
  return (
    <Suspense>
      <MonitorContent />
    </Suspense>
  );
}
