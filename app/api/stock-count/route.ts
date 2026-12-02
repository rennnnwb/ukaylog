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
    if (user.role !== "ADMIN" && user.role !== "CASHIER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 2. Read the input
    const category = req.nextUrl.searchParams.get("category")?.trim();

    // 3. Run the query
    if (category) {
      const countRows = await query(
        "SELECT COUNT(*) AS expectedQty FROM Item WHERE category = ? AND status = 'AVAILABLE'",
        [category]
      );
      return NextResponse.json({ expectedQty: Number(countRows[0]?.expectedQty || 0) });
    }

    const categoriesRows = await query(
      "SELECT DISTINCT category FROM Item ORDER BY category ASC"
    );

    const history = await query(
      "SELECT sc.*, u.fullName AS countedByName FROM StockCount sc JOIN `User` u ON sc.countedBy = u.id ORDER BY sc.id DESC"
    );

    // 4. Return JSON
    return NextResponse.json({
      categories: categoriesRows.map((row) => row.category),
      history,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load stock counts" }, { status: 500 });
  }
}

export async function POST (req: NextRequest) {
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
    const category = body.category?.trim();
    const actualQty = Number(body.actualQty);
    const remarks = body.remarks?.trim() || "";

    if (!category || isNaN(actualQty) || actualQty < 0) {
      return NextResponse.json({ error: "Category and valid actual quantity are required" }, { status: 400 });
    }

    // 3. Compute expectedQty on the server from AVAILABLE items in that category
    const countRows = await query(
      "SELECT COUNT(*) AS expectedQty FROM Item WHERE category = ? AND status = 'AVAILABLE'",
      [category]
    );
    const expectedQty = Number(countRows[0]?.expectedQty || 0);

    await query(
      "INSERT INTO StockCount (countedBy, category, expectedQty, actualQty, remarks) VALUES (?, ?, ?, ?, ?)",
      [user.id, category, expectedQty, actualQty, remarks]
    );

    // 4. Return JSON
    return NextResponse.json({ message: "Stock count saved" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save stock count" }, { status: 500 });
  }
}
