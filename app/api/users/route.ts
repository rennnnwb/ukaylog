import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export async function GET () {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input (none needed)

    // 3. Run the query (never return passwordHash)
    const users = await query(
      "SELECT id, fullName, username, role, isActive, createdAt FROM `User` ORDER BY id DESC"
    );

    // 4. Return JSON
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

export async function POST (req: NextRequest) {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const body = await req.json();
    const fullName = body.fullName?.trim();
    const username = body.username?.trim();
    const password = body.password;
    const role = body.role;

    if (!fullName || !username || !password || !role) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const allowedRoles = ["ADMIN", "CASHIER", "SORTER"];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // 3. Run the query
    const existing = await query("SELECT id FROM `User` WHERE username = ?", [username]);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Username already exists" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    await query(
      "INSERT INTO `User` (fullName, username, passwordHash, role, isActive) VALUES (?, ?, ?, ?, TRUE)",
      [fullName, username, passwordHash, role]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "User created" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PATCH (req: NextRequest) {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const body = await req.json();
    const id = Number(body.id);
    const isActive = Boolean(body.isActive);

    if (!id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }

    // 3. Run the query
    await query("UPDATE `User` SET isActive = ? WHERE id = ?", [isActive, id]);

    // 4. Return JSON
    return NextResponse.json({ message: "User updated" });
  } catch {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
