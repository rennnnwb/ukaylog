import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function POST () {
  // 1. Check the user
  await getCurrentUser();

  // 2. Read the input (none needed)
  // 3. Run the query (none needed)

  // 4. Return JSON and clear the cookie
  const res = NextResponse.json({ message: "Logged out" });
  res.cookies.set("token", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
