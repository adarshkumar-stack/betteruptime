import type {
  AddWebsiteResponse,
  ApiMessage,
  MonitorResponse,
  OverviewResponse,
} from "./types";

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & ApiMessage;

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function signup(email: string, password: string) {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_email: email, password }),
  });

  return readJson<ApiMessage>(response);
}

export async function signin(email: string, password: string) {
  const response = await fetch("/api/auth/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  return readJson<ApiMessage & { userId?: string }>(response);
}

export async function signout() {
  const response = await fetch("/api/auth/signout", {
    method: "POST",
  });

  return readJson<ApiMessage>(response);
}

export async function getOverview() {
  const response = await fetch("/api/user", {
    cache: "no-store",
  });

  return readJson<OverviewResponse>(response);
}

export async function addWebsite(url: string) {
  const response = await fetch("/api/user/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  return readJson<AddWebsiteResponse>(response);
}

export async function removeWebsite(url: string) {
  const response = await fetch("/api/user/remove", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  return readJson<ApiMessage>(response);
}

export async function getMonitorData(websiteId: string) {
  const response = await fetch("/api/user/monitor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ website_id: websiteId }),
  });

  return readJson<MonitorResponse>(response);
}
