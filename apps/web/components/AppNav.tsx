"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signout } from "@/lib/api";

type AppNavProps = {
  email?: string;
};

export default function AppNav({ email }: AppNavProps) {
  const router = useRouter();

  async function handleSignout() {
    await signout().catch(() => undefined);
    router.push("/auth");
  }

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-3 font-semibold text-slate-950">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-slate-950 text-sm text-white">
            BU
          </span>
          <span>BetterUptime</span>
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {email ? <span className="hidden text-slate-500 sm:inline">{email}</span> : null}
          <button
            className="rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
            onClick={handleSignout}
            type="button"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
