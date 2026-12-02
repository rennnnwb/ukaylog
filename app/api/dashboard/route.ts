import { NextResponse } from "next/server";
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

    // 3. Run the queries
    const availableRows = await query(
      "SELECT COUNT(*) AS total FROM Item WHERE status = 'AVAILABLE'"
    );

    const soldTodayRows = await query(
      "SELECT COUNT(*) AS totalSold FROM SaleItem si JOIN Sale s ON si.saleId = s.id WHERE DATE(s.saleDate) = CURDATE()"
    );

    const salesTodayRows = await query(
      "SELECT COALESCE(SUM(totalAmount), 0) AS totalAmount FROM Sale WHERE DATE(saleDate) = CURDATE()"
    );

    const statusRows = await query(
      "SELECT status, COUNT(*) AS count FROM Item GROUP BY status"
    );

    const balesMonthRows = await query(
      "SELECT COUNT(*) AS total FROM Bale WHERE YEAR(dateReceived) = YEAR(CURDATE()) AND MONTH(dateReceived) = MONTH(CURDATE())"
    );

    // 4. Return JSON
    return NextResponse.json({
      totalAvailable: Number(availableRows[0]?.total || 0),
      totalSoldToday: Number(soldTodayRows[0]?.totalSold || 0),
      todaySalesAmount: Number(salesTodayRows[0]?.totalAmount || 0),
      itemsPerStatus: statusRows,
      balesThisMonth: Number(balesMonthRows[0]?.total || 0),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
