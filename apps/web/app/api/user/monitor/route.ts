import { NextRequest } from "next/server";
import { proxyRequest } from "@/lib/server-api";

export async function POST(request: NextRequest) {
  return proxyRequest(request, "/api/user/monitor", {
    method: "POST",
    body: await request.json(),
  });
}
