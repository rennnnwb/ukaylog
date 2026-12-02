import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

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

    // 3. Run the query
    const suppliers = await query("SELECT * FROM Supplier ORDER BY id DESC");

    // 4. Return JSON
    return NextResponse.json({ suppliers });
  } catch {
    return NextResponse.json({ error: "Failed to load suppliers" }, { status: 500 });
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
    const name = body.name?.trim();
    const address = body.address?.trim() || "";
    const contactPerson = body.contactPerson?.trim() || "";
    const phone = body.phone?.trim() || "";

    if (!name) {
      return NextResponse.json({ error: "Supplier name is required" }, { status: 400 });
    }

    // 3. Run the query
    await query(
      "INSERT INTO Supplier (name, address, contactPerson, phone) VALUES (?, ?, ?, ?)",
      [name, address, contactPerson, phone]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Supplier added" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add supplier" }, { status: 500 });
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
    const name = body.name?.trim();
    const address = body.address?.trim() || "";
    const contactPerson = body.contactPerson?.trim() || "";
    const phone = body.phone?.trim() || "";

    if (!id || !name) {
      return NextResponse.json({ error: "Supplier id and name are required" }, { status: 400 });
    }

    // 3. Run the query
    await query(
      "UPDATE Supplier SET name = ?, address = ?, contactPerson = ?, phone = ? WHERE id = ?",
      [name, address, contactPerson, phone, id]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Supplier updated" });
  } catch {
    return NextResponse.json({ error: "Failed to update supplier" }, { status: 500 });
  }
}

export async function DELETE (req: NextRequest) {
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
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Supplier id is required" }, { status: 400 });
    }

    // 3. Run the query (prevent deleting suppliers that already have bales)
    const baleRows = await query("SELECT id FROM Bale WHERE supplierId = ?", [id]);
    if (baleRows.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete a supplier that already has bales" },
        { status: 400 }
      );
    }

    await query("DELETE FROM Supplier WHERE id = ?", [id]);

    // 4. Return JSON
    return NextResponse.json({ message: "Supplier removed" });
  } catch {
    return NextResponse.json({ error: "Failed to remove supplier" }, { status: 500 });
  }
}
