import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { checkPassword, createToken } from "@/lib/auth";

export async function POST (req: NextRequest) {
  try {
    // 1. Check the user (not needed for login, since the user is logging in)

    // 2. Read the input
    const body = await req.json();
    const username = body.username?.trim();
    const password = body.password;

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
    }

    // 3. Run the query
    const users = await query(
      "SELECT id, fullName, username, passwordHash, role, isActive FROM User WHERE username = ?",
      [username]
    );

    if (users.length === 0) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const user = users[0];

    if (!user.isActive) {
      return NextResponse.json({ error: "Account is deactivated" }, { status: 403 });
    }

    const isMatch = await checkPassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const token = await createToken({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    });

    // 4. Return JSON and set the httpOnly cookie
    const res = NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
      },
    });

    res.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
