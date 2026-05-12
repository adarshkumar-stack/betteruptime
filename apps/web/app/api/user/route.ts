import { NextRequest } from "next/server";
import { proxyRequest } from "@/lib/server-api";

export async function GET(request: NextRequest) {
  return proxyRequest(request, "/api/user");
}
