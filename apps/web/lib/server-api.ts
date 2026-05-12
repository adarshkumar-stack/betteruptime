import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3001";

type ProxyOptions = {
  method?: string;
  body?: unknown;
};

export async function proxyRequest(
  request: NextRequest,
  path: string,
  options: ProxyOptions = {},
) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  const cookie = request.headers.get("cookie");

  if (cookie) {
    headers.cookie = cookie;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const text = await response.text();
  const proxyResponse = new NextResponse(text, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") || "application/json",
    },
  });
  const setCookie = response.headers.get("set-cookie");

  if (setCookie) {
    proxyResponse.headers.set("set-cookie", setCookie);
  }

  return proxyResponse;
}
