import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET () {
  // 1. Check the user
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  // 2. Read the input (none needed)
  // 3. Run the query (user info is already in the token)

  // 4. Return JSON
  return NextResponse.json({ user });
}
