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
    if (user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const barcode = req.nextUrl.searchParams.get("barcode")?.trim();
    if (!barcode) {
      return NextResponse.json({ error: "Barcode is required" }, { status: 400 });
    }

    // 3. Run the query
    const items = await query(
      "SELECT id, barcode, category, grade, price, status FROM Item WHERE barcode = ?",
      [barcode]
    );

    if (items.length === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const item = items[0];
    if (item.status !== "AVAILABLE") {
      return NextResponse.json({ error: `Item is not available (${item.status})` }, { status: 400 });
    }

    // 4. Return JSON
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Failed to find item" }, { status: 500 });
  }
}

export async function POST (req: NextRequest) {
  const conn = await pool.getConnection();

  try {
    // 1. Check the user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }
    if (user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const body = await req.json();
    const itemIds: number[] = Array.isArray(body.itemIds) ? body.itemIds.map((id: any) => Number(id)) : [];
    const customTotal = body.totalAmount !== undefined && body.totalAmount !== "" ? Number(body.totalAmount) : null;

    if (itemIds.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (customTotal !== null && (isNaN(customTotal) || customTotal < 0)) {
      return NextResponse.json({ error: "Invalid total amount" }, { status: 400 });
    }

    // Step 1: Start database transaction
    await conn.beginTransaction();

    // Step 2: Lock cart items and confirm all are AVAILABLE
    const placeholders = itemIds.map(() => "?").join(",");
    const [lockedRows]: any = await conn.execute(
      `SELECT id, barcode, price, status FROM Item WHERE id IN (${placeholders}) FOR UPDATE`,
      itemIds
    );

    if (lockedRows.length !== itemIds.length) {
      await conn.rollback();
      return NextResponse.json({ error: "Some items in cart do not exist" }, { status: 400 });
    }

    for (const item of lockedRows) {
      if (item.status !== "AVAILABLE") {
        await conn.rollback();
        return NextResponse.json(
          { error: `Item ${item.barcode} is no longer available (${item.status})` },
          { status: 400 }
        );
      }
    }

    // Compute totalAmount from database prices, or use agreed tawad total if provided
    let totalAmount = 0;
    for (const item of lockedRows) {
      totalAmount += Number(item.price);
    }
    if (customTotal !== null) {
      totalAmount = customTotal;
    }

    // Step 3: Generate OR-YYYY-0001 receipt number and insert into Sale
    const year = new Date().getFullYear();
    const [countRows]: any = await conn.execute(
      "SELECT COUNT(*) AS total FROM Sale WHERE YEAR(saleDate) = ?",
      [year]
    );
    const nextNumber = Number(countRows[0]?.total || 0) + 1;
    const receiptNo = `OR-${year}-${String(nextNumber).padStart(4, "0")}`;

    const [saleResult]: any = await conn.execute(
      "INSERT INTO Sale (cashierId, receiptNo, totalAmount) VALUES (?, ?, ?)",
      [user.id, receiptNo, totalAmount]
    );
    const saleId = saleResult.insertId;

    // Step 4: Insert each item into SaleItem using database price
    for (const item of lockedRows) {
      await conn.execute(
        "INSERT INTO SaleItem (saleId, itemId, salePrice) VALUES (?, ?, ?)",
        [saleId, item.id, Number(item.price)]
      );
    }

    // Step 5: Mark all cart items as SOLD and verify affectedRows matches cart size
    const [updateResult]: any = await conn.execute(
      `UPDATE Item SET status = 'SOLD' WHERE id IN (${placeholders}) AND status = 'AVAILABLE'`,
      itemIds
    );

    if (updateResult.affectedRows !== itemIds.length) {
      await conn.rollback();
      return NextResponse.json({ error: "Checkout failed while updating items" }, { status: 400 });
    }

    // Step 6: Commit transaction
    await conn.commit();

    // 4. Return JSON
    return NextResponse.json({ message: "Sale completed", receiptNo, saleId, totalAmount }, { status: 201 });
  } catch {
    await conn.rollback();
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  } finally {
    conn.release();
  }
}
