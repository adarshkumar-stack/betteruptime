import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7faf9] text-slate-950">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 sm:px-6">
        <nav className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3 font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-slate-950 text-sm text-white">
              BU
            </span>
            <span>BetterUptime</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link className="text-sm font-medium text-slate-600 hover:text-slate-950" href="/auth">
              Login
            </Link>
            <Link className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" href="/auth?mode=signup">
              Start
            </Link>
          </div>
        </nav>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_440px]">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Uptime monitoring
            </p>
            <h1 className="max-w-3xl text-5xl font-bold leading-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Monitor your websites from one calm dashboard.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Add a URL, check live status, review recent response times by region, and keep the important services visible before something breaks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800" href="/auth?mode=signup">
                Start monitoring
              </Link>
              <Link className="rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950" href="/auth">
                I already have an account
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-sm font-semibold text-slate-950">Demo monitor</p>
                <p className="text-xs text-slate-500">Last checks across regions</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Online
              </span>
            </div>
            <div className="space-y-3">
              {[
                ["https://example.com", "up", "118 ms"],
                ["https://portfolio.dev", "up", "96 ms"],
                ["https://api.service.dev", "pending", "--"],
              ].map(([url, status, timing]) => (
                <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md border border-slate-100 p-3" key={url}>
                  <span className="truncate text-sm font-medium text-slate-800">{url}</span>
                  <span className="text-xs capitalize text-slate-500">{status}</span>
                  <span className="font-mono text-xs text-slate-700">{timing}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
