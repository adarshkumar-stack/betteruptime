const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      (payload as { message?: string } | null)?.message ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export async function signin(email: string, password: string) {
  return apiRequest<{ message: string; userId: string }>("/api/auth/signin", {
    method: "POST",
    body: { email, password },
  });
}

export async function signup(user_email: string, password: string) {
  return apiRequest<{ message: string; data?: { id: string; email: string } }>("/api/auth/signup", {
    method: "POST",
    body: { user_email, password },
  });
}

export async function fetchOverview() {
  return apiRequest<import("./types").OverviewResponse>("/api/user");
}

export async function fetchWebsiteMonitor(websiteId: string) {
  const query = new URLSearchParams({ websiteid: websiteId }).toString();
  return apiRequest<import("./types").MonitorResponse>(`/api/user/monitor?${query}`);
}

export { API_BASE_URL };
