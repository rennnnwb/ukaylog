"use client";

import { useEffect, useState } from "react";

interface StatusCount {
  status: string;
  count: number;
}

interface DashboardData {
  totalAvailable: number;
  totalSoldToday: number;
  todaySalesAmount: number;
  itemsPerStatus: StatusCount[];
  balesThisMonth: number;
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
        <p className="text-sm text-[#6B7280] mt-1">Daily store summary and inventory status</p>
      </div>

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
        </div>
      </div>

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
    </div>
  );
}
