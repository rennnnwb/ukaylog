import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET (req: NextRequest) {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN" && user.role !== "SORTER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const baleId = req.nextUrl.searchParams.get("id");

    // 3. Run the query
    if (baleId) {
      const baleRows = await query(
        "SELECT b.*, s.name AS supplierName, u.fullName AS receivedByName FROM Bale b JOIN Supplier s ON b.supplierId = s.id JOIN `User` u ON b.receivedBy = u.id WHERE b.id = ?",
        [Number(baleId)]
      );

      if (baleRows.length === 0) {
        return NextResponse.json({ error: "Bale not found" }, { status: 404 });
      }

      const items = await query(
        "SELECT i.*, u.fullName AS sortedByName FROM Item i JOIN `User` u ON i.sortedBy = u.id WHERE i.baleId = ? ORDER BY i.id DESC",
        [Number(baleId)]
      );

      // 4. Return JSON
      return NextResponse.json({ bale: baleRows[0], items });
    }

    const bales = await query(
      "SELECT b.*, s.name AS supplierName, u.fullName AS receivedByName FROM Bale b JOIN Supplier s ON b.supplierId = s.id JOIN `User` u ON b.receivedBy = u.id ORDER BY b.id DESC"
    );

    // 4. Return JSON
    return NextResponse.json({ bales });
  } catch {
    return NextResponse.json({ error: "Failed to load bales" }, { status: 500 });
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
    const supplierId = Number(body.supplierId);
    const baleCode = body.baleCode?.trim();
    const category = body.category?.trim();
    const totalPieces = Number(body.totalPieces);
    const cost = Number(body.cost);

    if (!supplierId || !baleCode || !category || !totalPieces || totalPieces <= 0 || isNaN(cost) || cost < 0) {
      return NextResponse.json({ error: "All bale fields are required" }, { status: 400 });
    }

    // 3. Run the query
    const existing = await query("SELECT id FROM Bale WHERE baleCode = ?", [baleCode]);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Bale code already exists" }, { status: 400 });
    }

    await query(
      "INSERT INTO Bale (supplierId, receivedBy, baleCode, category, totalPieces, cost) VALUES (?, ?, ?, ?, ?, ?)",
      [supplierId, user.id, baleCode, category, totalPieces, cost]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Bale recorded" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record bale" }, { status: 500 });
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
      return NextResponse.json({ error: "Bale id is required" }, { status: 400 });
    }

    // 3. Run the query (prevent deleting bales that already have items)
    const itemRows = await query("SELECT id FROM Item WHERE baleId = ?", [id]);
    if (itemRows.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete a bale that already has items" },
        { status: 400 }
      );
    }

    await query("DELETE FROM Bale WHERE id = ?", [id]);

    // 4. Return JSON
    return NextResponse.json({ message: "Bale removed" });
  } catch {
    return NextResponse.json({ error: "Failed to remove bale" }, { status: 500 });
  }
}
