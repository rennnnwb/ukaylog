import { NextRequest, NextResponse } from "next/server";
import pool, { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET (req: NextRequest) {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN" && user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const saleId = req.nextUrl.searchParams.get("id");

    // 3. Run the query
    if (saleId) {
      const saleRows = await query(
        "SELECT s.*, u.fullName AS cashierName FROM Sale s JOIN `User` u ON s.cashierId = u.id WHERE s.id = ?",
        [Number(saleId)]
      );

      if (saleRows.length === 0) {
        return NextResponse.json({ error: "Sale not found" }, { status: 404 });
      }

      const items = await query(
        "SELECT si.id, si.salePrice, i.barcode, i.category, i.grade FROM SaleItem si JOIN Item i ON si.itemId = i.id WHERE si.saleId = ?",
        [Number(saleId)]
      );

      // 4. Return JSON
      return NextResponse.json({ sale: saleRows[0], items });
    }

    const sales = await query(
      "SELECT s.*, u.fullName AS cashierName FROM Sale s JOIN `User` u ON s.cashierId = u.id ORDER BY s.id DESC"
    );

    // 4. Return JSON
    return NextResponse.json({ sales });
  } catch {
    return NextResponse.json({ error: "Failed to load sales" }, { status: 500 });
  }
}

export async function PATCH (req: NextRequest) {
  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN" && user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const body = await req.json();
    const id = Number(body.id);
    const totalAmount = Number(body.totalAmount);

    if (!id || isNaN(totalAmount) || totalAmount < 0) {
      return NextResponse.json({ error: "Valid sale id and total amount are required" }, { status: 400 });
    }

    // 3. Run the query
    await query("UPDATE Sale SET totalAmount = ? WHERE id = ?", [totalAmount, id]);

    // 4. Return JSON
    return NextResponse.json({ message: "Sale total updated" });
  } catch {
    return NextResponse.json({ error: "Failed to update sale" }, { status: 500 });
  }
}

export async function DELETE (req: NextRequest) {
  const conn = await pool.getConnection();

  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "ADMIN" && user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const id = Number(req.nextUrl.searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Sale id is required" }, { status: 400 });
    }

    // 3. Run inside a transaction: restore items to AVAILABLE, delete SaleItem, delete Sale
    await conn.beginTransaction();

    const [saleItems]: any = await conn.execute(
      "SELECT itemId FROM SaleItem WHERE saleId = ?",
      [id]
    );

    await conn.execute("DELETE FROM SaleItem WHERE saleId = ?", [id]);

    if (saleItems.length > 0) {
      const itemIds = saleItems.map((row: any) => row.itemId);
      const placeholders = itemIds.map(() => "?").join(",");
      await conn.execute(
        `UPDATE Item SET status = 'AVAILABLE' WHERE id IN (${placeholders})`,
        itemIds
      );
    }

    await conn.execute("DELETE FROM Sale WHERE id = ?", [id]);
    await conn.commit();

    // 4. Return JSON
    return NextResponse.json({ message: "Sale removed" });
  } catch {
    await conn.rollback();
    return NextResponse.json({ error: "Failed to remove sale" }, { status: 500 });
  } finally {
    conn.release();
  }
}
