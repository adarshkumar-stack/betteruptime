"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuth = pathname === "/auth";

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/" className="brand">PulseBoard</Link>
        <nav className="nav-links">
          <Link href="/" className={pathname === "/" ? "active" : ""}>Home</Link>
          <Link href="/dashboard" className={pathname.startsWith("/dashboard") ? "active" : ""}>Dashboard</Link>
        </nav>
        {isAuth ? (
          <Link href="/" className="cta small">Back</Link>
        ) : (
          <button
            className="cta small"
            onClick={() => {
              localStorage.removeItem("pb_user_id");
              router.push("/auth");
            }}
          >
            Sign out
          </button>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}
