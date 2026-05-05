"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { signin, signup } from "../../lib/api";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const title = useMemo(() => (mode === "signin" ? "Sign In" : "Create Account"), [mode]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      if (mode === "signin") {
        const data = await signin(email, password);
        localStorage.setItem("pb_user_id", data.userId);
      } else {
        await signup(email, password);
      }
      router.push("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-card reveal delay-1">
        <p className="eyebrow">PulseBoard Access</p>
        <h1>{title}</h1>
        <p className="muted">Use your backend auth routes to continue.</p>
        <form onSubmit={onSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button type="submit" disabled={loading} className="cta">
            {loading ? "Please wait..." : title}
          </button>
        </form>
        {message ? <p className="error">{message}</p> : null}
        <div className="auth-switch">
          <button
            className={mode === "signin" ? "active" : ""}
            onClick={() => setMode("signin")}
            type="button"
          >
            Sign In
          </button>
          <button
            className={mode === "signup" ? "active" : ""}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign Up
          </button>
        </div>
        <Link href="/" className="muted">
          Back to landing
        </Link>
      </div>
    </section>
  );
}
