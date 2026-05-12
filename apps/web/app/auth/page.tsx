"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useMemo, useState } from "react";
import { signin, signup } from "@/lib/api";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const title = useMemo(
    () => (mode === "login" ? "Login to your monitor" : "Create your account"),
    [mode],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        await signup(email, password);
        await signin(email, password);
      } else {
        await signin(email, password);
      }
      router.push("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f7faf9] text-slate-950 lg:grid-cols-[1fr_480px]">
      <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-white text-sm text-slate-950">
            BU
          </span>
          <span>BetterUptime</span>
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
            Website operations
          </p>
          <h1 className="mt-4 max-w-xl text-5xl font-bold leading-tight">
            Your uptime checks, accounts, and websites in one place.
          </h1>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-3 font-semibold lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-slate-950 text-sm text-white">
              BU
            </span>
            <span>BetterUptime</span>
          </Link>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="mt-2 text-sm text-slate-500">
                {mode === "login" ? "Use your email and password to continue." : "Sign up, then you will be sent to the dashboard."}
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 rounded-md bg-slate-100 p-1">
              <button
                className={`rounded px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
                onClick={() => setMode("login")}
                type="button"
              >
                Login
              </button>
              <button
                className={`rounded px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"}`}
                onClick={() => setMode("signup")}
                type="button"
              >
                Sign up
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-slate-950"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                <input
                  className="w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none transition focus:border-slate-950"
                  minLength={4}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 4 characters"
                  required
                  type="password"
                  value={password}
                />
              </label>

              {message ? (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {message}
                </p>
              ) : null}

              <button
                className="w-full rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                disabled={isLoading}
                type="submit"
              >
                {isLoading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthForm />
    </Suspense>
  );
}
