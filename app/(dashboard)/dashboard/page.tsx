"use client";

import { useEffect, useState } from "react";

interface StatusCount {
  status: string;
  count: number;
}

interface CategorySale {
  category: string;
  grade: string;
  itemsSold: number;
  totalRevenue: number;
}

interface SupplierStat {
  supplierName: string;
  totalBales: number;
  totalCost: number;
  goodItems: number;
  totalSales: number;
}

interface StockVariance {
  id: number;
  category: string;
  expectedQty: number;
  actualQty: number;
  variance: number;
  countDate: string;
}

interface TopBale {
  baleCode: string;
  category: string;
  itemsSold: number;
  totalSales: number;
}

interface DashboardData {
  totalAvailable: number;
  totalSoldToday: number;
  todaySalesAmount: number;
  balesThisMonth: number;
  baleCapitalThisMonth: number;
  itemsPerStatus: StatusCount[];
  salesByCategory: CategorySale[];
  supplierStats: SupplierStat[];
  stockVariances: StockVariance[];
  topSellingBales: TopBale[];
}

export default function DashboardPage () {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard () {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Failed to load dashboard");
          return;
        }
        setData(json);
      } catch {
        setError("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="text-[#6B7280]">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="text-[#DC2626]">{error}</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Dashboard</h1>
        <p className="text-sm text-[#6B7280] mt-1">Daily store summary, sales analytics, and audit status</p>
      </div>

      {/* KPI Cards (Q1, Q3, Q6) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-5 border-l-4 border-l-[#0F766E]">
          <p className="text-xs font-medium uppercase text-[#6B7280]">Available Items</p>
          <p className="text-3xl font-bold text-[#0F766E] mt-2">{data?.totalAvailable ?? 0}</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-5 border-l-4 border-l-[#16A34A]">
          <p className="text-xs font-medium uppercase text-[#6B7280]">Sold Today</p>
          <p className="text-3xl font-bold text-[#16A34A] mt-2">{data?.totalSoldToday ?? 0}</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-5 border-l-4 border-l-[#111827]">
          <p className="text-xs font-medium uppercase text-[#6B7280]">Today&apos;s Sales</p>
          <p className="text-3xl font-bold text-[#111827] mt-2">
            ₱{Number(data?.todaySalesAmount ?? 0).toFixed(2)}
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-5 border-l-4 border-l-[#D97706]">
          <p className="text-xs font-medium uppercase text-[#6B7280]">Bales This Month</p>
          <p className="text-3xl font-bold text-[#D97706] mt-2">{data?.balesThisMonth ?? 0}</p>
          <p className="text-xs text-[#6B7280] mt-1">
            Capital: ₱{Number(data?.baleCapitalThisMonth ?? 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Row 1: Items Per Status (Q3) + Sales by Category & Grade (Q2) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-6">
          <h2 className="text-lg font-semibold text-[#111827] mb-4">Items Per Status</h2>
          {data && data.itemsPerStatus.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No items yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0F766E] text-[#FFFFFF]">
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.itemsPerStatus.map((row) => (
                    <tr key={row.status} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{row.status}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-6">
          <h2 className="text-lg font-semibold text-[#111827] mb-4">Top Sales by Category &amp; Grade</h2>
          {data && data.salesByCategory.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No sales recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0F766E] text-[#FFFFFF]">
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Sold</th>
                    <th className="py-2.5 px-3">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.salesByCategory.map((row, idx) => (
                    <tr key={`${row.category}-${row.grade}-${idx}`} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{row.category}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.grade}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.itemsSold}</td>
                      <td className="py-2.5 px-3 text-[#16A34A] font-medium">
                        ₱{Number(row.totalRevenue).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Supplier Performance (Q4) + Stock Count Variances (Q5) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-6">
          <h2 className="text-lg font-semibold text-[#111827] mb-4">Supplier Performance</h2>
          {data && data.supplierStats.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No supplier bales yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0F766E] text-[#FFFFFF]">
                    <th className="py-2.5 px-3">Supplier</th>
                    <th className="py-2.5 px-3">Bales</th>
                    <th className="py-2.5 px-3">Bale Cost</th>
                    <th className="py-2.5 px-3">Available/Premium</th>
                    <th className="py-2.5 px-3">Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.supplierStats.map((row) => (
                    <tr key={row.supplierName} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{row.supplierName}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.totalBales}</td>
                      <td className="py-2.5 px-3 text-[#111827]">₱{Number(row.totalCost).toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-[#0F766E] font-medium">{row.goodItems}</td>
                      <td className="py-2.5 px-3 text-[#16A34A] font-medium">
                        ₱{Number(row.totalSales).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-6">
          <h2 className="text-lg font-semibold text-[#111827] mb-4">Recent Stock Count Audits</h2>
          {data && data.stockVariances.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No stock counts recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0F766E] text-[#FFFFFF]">
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Expected</th>
                    <th className="py-2.5 px-3">Actual</th>
                    <th className="py-2.5 px-3">Variance</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.stockVariances.map((row) => (
                    <tr key={row.id} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{row.category}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.expectedQty}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.actualQty}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={
                            row.variance === 0
                              ? "text-[#16A34A] font-medium"
                              : "text-[#D97706] font-medium"
                          }
                        >
                          {row.variance > 0 ? `+${row.variance}` : row.variance}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Top-Selling Bales */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-6">
        <h2 className="text-lg font-semibold text-[#111827] mb-4">Top-Selling Bales</h2>
        {data && data.topSellingBales.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No bale sales recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-[#0F766E] text-[#FFFFFF]">
                  <th className="py-2.5 px-3">Bale Code</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Items Sold</th>
                  <th className="py-2.5 px-3">Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {data?.topSellingBales.map((row) => (
                  <tr key={row.baleCode} className="border-b border-[#E5E7EB]">
                    <td className="py-2.5 px-3 text-[#111827] font-medium">{row.baleCode}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{row.category}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{row.itemsSold}</td>
                    <td className="py-2.5 px-3 text-[#16A34A] font-medium">
                      ₱{Number(row.totalSales).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
