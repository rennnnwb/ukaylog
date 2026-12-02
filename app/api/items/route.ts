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
    const params = req.nextUrl.searchParams;
    const status = params.get("status") || "";
    const grade = params.get("grade") || "";
    const category = params.get("category") || "";
    const baleId = params.get("baleId") || "";
    const barcode = params.get("barcode")?.trim() || "";

    // 3. Run the query with optional filters
    let sql = "SELECT i.*, b.baleCode, u.fullName AS sortedByName FROM Item i JOIN Bale b ON i.baleId = b.id JOIN `User` u ON i.sortedBy = u.id WHERE 1=1";
    const values: any[] = [];

    if (status) {
      sql += " AND i.status = ?";
      values.push(status);
    }
    if (grade) {
      sql += " AND i.grade = ?";
      values.push(grade);
    }
    if (category) {
      sql += " AND i.category LIKE ?";
      values.push(`%${category}%`);
    }
    if (baleId) {
      sql += " AND i.baleId = ?";
      values.push(Number(baleId));
    }
    if (barcode) {
      sql += " AND i.barcode LIKE ?";
      values.push(`%${barcode}%`);
    }

    sql += " ORDER BY i.id DESC";
    const items = await query(sql, values);

    // 4. Return JSON
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Failed to load items" }, { status: 500 });
  }
}

export async function POST (req: NextRequest) {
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
    const body = await req.json();
    const baleId = Number(body.baleId);
    const barcode = body.barcode?.trim();
    const category = body.category?.trim();
    const grade = body.grade;
    const price = Number(body.price);

    if (!baleId || !barcode || !category || !grade || isNaN(price) || price < 0) {
      return NextResponse.json({ error: "All item fields are required" }, { status: 400 });
    }

    const allowedGrades = ["PREMIUM", "CLASS_A", "CLASS_B", "REJECT"];
    if (!allowedGrades.includes(grade)) {
      return NextResponse.json({ error: "Invalid grade" }, { status: 400 });
    }

    // 3. Run the query
    const existing = await query("SELECT id FROM Item WHERE barcode = ?", [barcode]);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Barcode already exists" }, { status: 400 });
    }

    await query(
      "INSERT INTO Item (baleId, sortedBy, barcode, category, grade, price, status) VALUES (?, ?, ?, ?, ?, ?, 'AVAILABLE')",
      [baleId, user.id, barcode, category, grade, price]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Item added" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add item" }, { status: 500 });
  }
}

export async function PATCH (req: NextRequest) {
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
    const body = await req.json();
    const id = Number(body.id);
    const grade = body.grade;
    const price = Number(body.price);
    const status = body.status;

    if (!id || !grade || !status || isNaN(price) || price < 0) {
      return NextResponse.json({ error: "Invalid item update fields" }, { status: 400 });
    }

    const allowedGrades = ["PREMIUM", "CLASS_A", "CLASS_B", "REJECT"];
    const allowedStatuses = ["AVAILABLE", "SOLD", "DAMAGED", "PULL_OUT"];
    if (!allowedGrades.includes(grade) || !allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid grade or status" }, { status: 400 });
    }

    // 3. Run the query
    await query(
      "UPDATE Item SET grade = ?, price = ?, status = ? WHERE id = ?",
      [grade, price, status, id]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Item updated" });
  } catch {
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}

export async function DELETE (req: NextRequest) {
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
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Item id is required" }, { status: 400 });
    }

    // 3. Run the query (prevent deleting sold items)
    const soldRows = await query("SELECT id FROM SaleItem WHERE itemId = ?", [id]);
    if (soldRows.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete an item that has already been sold" },
        { status: 400 }
      );
    }

    await query("DELETE FROM Item WHERE id = ?", [id]);

    // 4. Return JSON
    return NextResponse.json({ message: "Item removed" });
  } catch {
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
