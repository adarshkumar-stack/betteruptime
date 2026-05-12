import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ message: "Signed out" });

  response.cookies.set("jwt", "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });

  return response;
}
