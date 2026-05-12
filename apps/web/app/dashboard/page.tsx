"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import AppNav from "@/components/AppNav";
import { addWebsite, getOverview, removeWebsite } from "@/lib/api";
import type { OverviewResponse, WebsiteOverview } from "@/lib/types";

function latestStatus(website: WebsiteOverview) {
  const regions = website.regions || [];

  if (!regions.length) return "pending";
  if (regions.some((region) => region.status === "down")) return "down";
  if (regions.some((region) => region.status === "up")) return "up";
  return regions[0]?.status || "pending";
}

function averageResponse(website: WebsiteOverview) {
  const values = website.regions
    .map((region) => Number(region.response_time_ms))
    .filter((value) => Number.isFinite(value));

  if (!values.length) return "--";

  return `${Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)} ms`;
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  const websites = useMemo(() => overview?.data || [], [overview]);

  async function loadData() {
    setIsLoading(true);
    setMessage("");
    try {
      setOverview(await getOverview());
    } catch (error) {
      if (error instanceof Error && error.message === "No data found") {
        setOverview({ email: "", data: [] });
      } else {
        setMessage(error instanceof Error ? error.message : "Could not load dashboard");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddWebsite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    try {
      const normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      const result = await addWebsite(normalizedUrl);
      setMessage(result.message || "Website added");
      setUrl("");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add website");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveWebsite(websiteUrl: string) {
    setMessage("");
    try {
      const result = await removeWebsite(websiteUrl);
      setMessage(result.message || "Website removed");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove website");
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faf9] text-slate-950">
      <AppNav email={overview?.email} />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Website overview</h1>
          </div>
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
            onClick={loadData}
            type="button"
          >
            Refresh
          </button>
        </div>

        <form className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto]" onSubmit={handleAddWebsite}>
          <input
            className="rounded-md border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-slate-950"
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com"
            required
            type="text"
            value={url}
          />
          <button
            className="rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? "Adding..." : "Add website"}
          </button>
        </form>

        {message ? (
          <p className="mb-6 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            {message}
          </p>
        ) : null}

        {isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading websites...
          </div>
        ) : websites.length ? (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-[1.5fr_0.6fr_0.7fr_0.7fr_auto] gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 max-md:hidden">
              <span>Website</span>
              <span>Status</span>
              <span>Regions</span>
              <span>Response</span>
              <span>Actions</span>
            </div>
            {websites.map((website) => {
              const status = latestStatus(website);
              return (
                <div className="grid gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0 md:grid-cols-[1.5fr_0.6fr_0.7fr_0.7fr_auto] md:items-center md:gap-4" key={website.id}>
                  <div className="min-w-0">
                    <Link className="block truncate font-semibold text-slate-950 hover:text-teal-700" href={`/dashboard/${website.id}?url=${encodeURIComponent(website.url)}`}>
                      {website.url}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      Added {new Date(website.timeadded).toLocaleString()}
                    </p>
                  </div>
                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${status === "up" ? "bg-emerald-50 text-emerald-700" : status === "down" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                    {status}
                  </span>
                  <span className="text-sm text-slate-600">{website.regions.length}</span>
                  <span className="font-mono text-sm text-slate-700">{averageResponse(website)}</span>
                  <div className="flex gap-2">
                    <Link className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950" href={`/dashboard/${website.id}?url=${encodeURIComponent(website.url)}`}>
                      Open
                    </Link>
                    <button
                      className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                      onClick={() => handleRemoveWebsite(website.url)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">No websites yet</h2>
            <p className="mt-2 text-sm text-slate-500">
              Add one URL above to start your demo dashboard.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
