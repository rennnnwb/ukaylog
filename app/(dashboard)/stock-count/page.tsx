"use client";

import { useEffect, useState } from "react";

interface StockCountRow {
  id: number;
  category: string;
  expectedQty: number;
  actualQty: number;
  countDate: string;
  remarks: string;
  countedByName: string;
}

export default function StockCountPage () {
  const [categories, setCategories] = useState<string[]>([]);
  const [history, setHistory] = useState<StockCountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState("");
  const [expectedQty, setExpectedQty] = useState<number | null>(null);
  const [actualQty, setActualQty] = useState("");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadStockCounts () {
    setError("");
    try {
      const res = await fetch("/api/stock-count");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load stock counts");
        return;
      }
      setCategories(data.categories);
      setHistory(data.history);
    } catch {
      setError("Failed to load stock counts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStockCounts();
  }, []);

  async function handleCategoryChange (selected: string) {
    setCategory(selected);
    setExpectedQty(null);
    if (!selected) return;

    try {
      const res = await fetch(`/api/stock-count?category=${encodeURIComponent(selected)}`);
      const data = await res.json();
      if (res.ok) {
        setExpectedQty(data.expectedQty);
      }
    } catch {
      setError("Failed to get expected quantity");
    }
  }

  async function handleSave (e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/stock-count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          actualQty: Number(actualQty),
          remarks,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save stock count");
        return;
      }

      setCategory("");
      setExpectedQty(null);
      setActualQty("");
      setRemarks("");
      await loadStockCounts();
    } catch {
      setError("Failed to save stock count");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading stock counts...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Stock Count</h1>
        <p className="text-sm text-[#6B7280] mt-1">Compare database stock against actual physical count</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Expected Qty</label>
          <input
            type="text"
            value={expectedQty === null ? "-" : String(expectedQty)}
            readOnly
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#6B7280] bg-[#F9FAFB]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Actual Qty</label>
          <input
            type="number"
            value={actualQty}
            onChange={(e) => setActualQty(e.target.value)}
            required
            min="0"
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Remarks</label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional notes"
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
        >
          {saving ? "Saving..." : "Save Count"}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
        <h2 className="text-lg font-semibold text-[#111827] mb-3">Count History</h2>

        {history.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No stock counts recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-[#0F766E] text-[#FFFFFF]">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Expected</th>
                  <th className="py-2.5 px-3">Actual</th>
                  <th className="py-2.5 px-3">Variance</th>
                  <th className="py-2.5 px-3">Counted By</th>
                  <th className="py-2.5 px-3">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => {
                  const variance = row.actualQty - row.expectedQty;
                  return (
                    <tr key={row.id} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#6B7280]">
                        {new Date(row.countDate).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{row.category}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.expectedQty}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.actualQty}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={
                            variance === 0
                              ? "text-[#16A34A] font-medium"
                              : "text-[#D97706] font-medium"
                          }
                        >
                          {variance > 0 ? `+${variance}` : variance}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#111827]">{row.countedByName}</td>
                      <td className="py-2.5 px-3 text-[#6B7280]">{row.remarks}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
