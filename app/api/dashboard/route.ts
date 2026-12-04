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

    // 3. Run the queries matching the 6 analytical questions
    // Q1: Total available, sold today, and today's sales amount
    const availableRows = await query(
      "SELECT COUNT(*) AS total FROM Item WHERE status = 'AVAILABLE'"
    );
    const soldTodayRows = await query(
      "SELECT COUNT(*) AS totalSold FROM SaleItem JOIN Sale ON SaleItem.saleId = Sale.id WHERE DATE(Sale.saleDate) = CURDATE()"
    );
    const salesTodayRows = await query(
      "SELECT COALESCE(SUM(totalAmount), 0) AS totalAmount FROM Sale WHERE DATE(saleDate) = CURDATE()"
    );

    // Q2: Sales by category and grade
    const salesByCategory = await query(
      "SELECT Item.category, Item.grade, COUNT(SaleItem.id) AS itemsSold, COALESCE(SUM(SaleItem.salePrice), 0) AS totalRevenue FROM SaleItem JOIN Item ON SaleItem.itemId = Item.id GROUP BY Item.category, Item.grade ORDER BY totalRevenue DESC LIMIT 10"
    );

    // Q3: Items per status
    const statusRows = await query(
      "SELECT status, COUNT(*) AS count FROM Item GROUP BY status"
    );

    // Q4: Supplier bales, cost, and available/premium items
    const supplierStats = await query(
      "SELECT Supplier.name AS supplierName, COUNT(DISTINCT Bale.id) AS totalBales, COALESCE(SUM(DISTINCT Bale.cost), 0) AS totalCost, COUNT(CASE WHEN Item.status = 'AVAILABLE' OR Item.grade = 'PREMIUM' THEN 1 END) AS goodItems, COALESCE(SUM(SaleItem.salePrice), 0) AS totalSales FROM Supplier JOIN Bale ON Supplier.id = Bale.supplierId LEFT JOIN Item ON Bale.id = Item.baleId LEFT JOIN SaleItem ON Item.id = SaleItem.itemId GROUP BY Supplier.id, Supplier.name ORDER BY goodItems DESC"
    );

    // Q5: Recent stock count variances
    const stockVariances = await query(
      "SELECT id, category, expectedQty, actualQty, (actualQty - expectedQty) AS variance, countDate FROM StockCount ORDER BY countDate DESC LIMIT 10"
    );

    // Q6: Bales received this month and total bale capital this month
    const balesMonthRows = await query(
      "SELECT COUNT(*) AS total, COALESCE(SUM(cost), 0) AS totalCapital FROM Bale WHERE YEAR(dateReceived) = YEAR(CURDATE()) AND MONTH(dateReceived) = MONTH(CURDATE())"
    );

    // Top-Selling Bales
    const topSellingBales = await query(
      "SELECT Bale.baleCode, Bale.category, COUNT(SaleItem.id) AS itemsSold, COALESCE(SUM(SaleItem.salePrice), 0) AS totalSales FROM Bale JOIN Item ON Bale.id = Item.baleId JOIN SaleItem ON Item.id = SaleItem.itemId GROUP BY Bale.baleCode, Bale.category HAVING COUNT(SaleItem.id) >= 1 ORDER BY itemsSold DESC LIMIT 10"
    );

    // 4. Return JSON
    return NextResponse.json({
      totalAvailable: Number(availableRows[0]?.total || 0),
      totalSoldToday: Number(soldTodayRows[0]?.totalSold || 0),
      todaySalesAmount: Number(salesTodayRows[0]?.totalAmount || 0),
      balesThisMonth: Number(balesMonthRows[0]?.total || 0),
      baleCapitalThisMonth: Number(balesMonthRows[0]?.totalCapital || 0),
      itemsPerStatus: statusRows,
      salesByCategory,
      supplierStats,
      stockVariances,
      topSellingBales,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
