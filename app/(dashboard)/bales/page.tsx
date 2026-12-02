"use client";

import { useEffect, useState } from "react";

interface Supplier {
  id: number;
  name: string;
}

interface Bale {
  id: number;
  baleCode: string;
  category: string;
  totalPieces: number;
  cost: number;
  dateReceived: string;
  supplierName: string;
  receivedByName: string;
}

interface BaleItem {
  id: number;
  barcode: string;
  category: string;
  grade: string;
  price: number;
  status: string;
  sortedByName: string;
}

export default function BalesPage () {
  const [bales, setBales] = useState<Bale[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedBale, setSelectedBale] = useState<Bale | null>(null);
  const [baleItems, setBaleItems] = useState<BaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [supplierId, setSupplierId] = useState("");
  const [baleCode, setBaleCode] = useState("");
  const [category, setCategory] = useState("");
  const [totalPieces, setTotalPieces] = useState("");
  const [cost, setCost] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadData () {
    setError("");
    try {
      const [balesRes, supRes] = await Promise.all([
        fetch("/api/bales"),
        fetch("/api/suppliers"),
      ]);
      const balesData = await balesRes.json();
      const supData = await supRes.json();

      if (!balesRes.ok) {
        setError(balesData.error || "Failed to load bales");
        return;
      }
      setBales(balesData.bales);
      if (supRes.ok) {
        setSuppliers(supData.suppliers);
      }
    } catch {
      setError("Failed to load bales");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreate (e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/bales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId: Number(supplierId),
          baleCode,
          category,
          totalPieces: Number(totalPieces),
          cost: Number(cost),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add bale");
        return;
      }

      setBaleCode("");
      setCategory("");
      setTotalPieces("");
      setCost("");
      await loadData();
    } catch {
      setError("Failed to add bale");
    } finally {
      setSaving(false);
    }
  }

  async function viewBaleDetails (id: number) {
    setError("");
    try {
      const res = await fetch(`/api/bales?id=${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load bale details");
        return;
      }
      setSelectedBale(data.bale);
      setBaleItems(data.items);
    } catch {
      setError("Failed to load bale details");
    }
  }

  async function handleDeleteBale (id: number) {
    if (!confirm("Remove this bale?")) return;
    setError("");

    try {
      const res = await fetch(`/api/bales?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to remove bale");
        return;
      }
      if (selectedBale && selectedBale.id === id) {
        setSelectedBale(null);
      }
      await loadData();
    } catch {
      setError("Failed to remove bale");
    }
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading bales...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Bales</h1>
        <p className="text-sm text-[#6B7280] mt-1">Record incoming bales and inspect sorted items</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Supplier</label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Bale Code</label>
          <input
            type="text"
            value={baleCode}
            onChange={(e) => setBaleCode(e.target.value)}
            placeholder="e.g. BALE-001"
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Shirts"
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Total Pieces</label>
          <input
            type="number"
            value={totalPieces}
            onChange={(e) => setTotalPieces(e.target.value)}
            required
            min="1"
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Cost (₱)</label>
          <input
            type="number"
            step="0.01"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            required
            min="0"
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
        >
          {saving ? "Saving..." : "Add Bale"}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead>
              <tr className="bg-[#0F766E] text-[#FFFFFF]">
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3">Supplier</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Pieces</th>
                <th className="py-2.5 px-3">Cost</th>
                <th className="py-2.5 px-3">Received By</th>
                <th className="py-2.5 px-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {bales.map((b) => (
                <tr key={b.id} className="border-b border-[#E5E7EB]">
                  <td className="py-2.5 px-3 text-[#111827] font-medium">{b.baleCode}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{b.supplierName}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{b.category}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{b.totalPieces}</td>
                  <td className="py-2.5 px-3 text-[#111827]">₱{Number(b.cost).toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-[#6B7280]">{b.receivedByName}</td>
                  <td className="py-2.5 px-3 flex gap-2">
                    <button
                      onClick={() => viewBaleDetails(b.id)}
                      className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#0F766E] hover:bg-[#F9FAFB]"
                    >
                      View Items
                    </button>
                    <button
                      onClick={() => handleDeleteBale(b.id)}
                      className="px-3 py-1 border border-[#DC2626] rounded-lg text-xs font-medium text-[#DC2626] hover:bg-[#F9FAFB]"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBale && (
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold text-[#111827]">
              Items in {selectedBale.baleCode} ({selectedBale.category})
            </h2>
            <button
              onClick={() => setSelectedBale(null)}
              className="text-sm text-[#6B7280] hover:text-[#111827]"
            >
              Close
            </button>
          </div>

          {baleItems.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No items sorted from this bale yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead>
                  <tr className="bg-[#0F766E] text-[#FFFFFF]">
                    <th className="py-2.5 px-3">Barcode</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Grade</th>
                    <th className="py-2.5 px-3">Price</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Sorted By</th>
                  </tr>
                </thead>
                <tbody>
                  {baleItems.map((item) => (
                    <tr key={item.id} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827]">{item.barcode}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{item.category}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{item.grade}</td>
                      <td className="py-2.5 px-3 text-[#111827]">₱{Number(item.price).toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-[#111827]">{item.status}</td>
                      <td className="py-2.5 px-3 text-[#6B7280]">{item.sortedByName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
