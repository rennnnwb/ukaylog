"use client";

import { useEffect, useState } from "react";

interface Sale {
  id: number;
  receiptNo: string;
  saleDate: string;
  totalAmount: number;
  cashierName: string;
}

interface SaleItemRow {
  id: number;
  barcode: string;
  category: string;
  grade: string;
  salePrice: number;
}

export default function SalesPage () {
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [receiptItems, setReceiptItems] = useState<SaleItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTotal, setEditTotal] = useState("");

  async function loadSales () {
    try {
      const res = await fetch("/api/sales");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load sales");
        return;
      }
      setSales(data.sales);
    } catch {
      setError("Failed to load sales");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  async function viewReceipt (id: number) {
    setError("");
    try {
      const res = await fetch(`/api/sales?id=${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load receipt");
        return;
      }
      setSelectedSale(data.sale);
      setReceiptItems(data.items);
    } catch {
      setError("Failed to load receipt");
    }
  }

  function startEditTotal (sale: Sale) {
    setEditingId(sale.id);
    setEditTotal(String(sale.totalAmount));
  }

  async function saveEditTotal (id: number) {
    setError("");
    try {
      const res = await fetch("/api/sales", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, totalAmount: Number(editTotal) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update total");
        return;
      }

      setEditingId(null);
      await loadSales();
      if (selectedSale && selectedSale.id === id) {
        setSelectedSale({ ...selectedSale, totalAmount: Number(editTotal) });
      }
    } catch {
      setError("Failed to update total");
    }
  }

  async function handleDeleteSale (id: number) {
    if (!confirm("Remove this sale? Sold items will become AVAILABLE again.")) return;
    setError("");

    try {
      const res = await fetch(`/api/sales?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to remove sale");
        return;
      }
      if (selectedSale && selectedSale.id === id) {
        setSelectedSale(null);
      }
      await loadSales();
    } catch {
      setError("Failed to remove sale");
    }
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading sales...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Sales</h1>
        <p className="text-sm text-[#6B7280] mt-1">View completed transactions, edit tawad totals, and view receipts</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6">
        {sales.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No sales recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-[#0F766E] text-[#FFFFFF]">
                  <th className="py-2.5 px-3">Receipt No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Cashier</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => {
                  const isEditing = editingId === sale.id;
                  return (
                    <tr key={sale.id} className="border-b border-[#E5E7EB]">
                      <td className="py-2.5 px-3 text-[#111827] font-medium">{sale.receiptNo}</td>
                      <td className="py-2.5 px-3 text-[#6B7280]">
                        {new Date(sale.saleDate).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-[#111827]">{sale.cashierName}</td>
                      <td className="py-2.5 px-3 text-[#111827]">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={editTotal}
                            onChange={(e) => setEditTotal(e.target.value)}
                            className="w-28 px-2 py-1 border border-[#E5E7EB] rounded text-xs"
                          />
                        ) : (
                          `₱${Number(sale.totalAmount).toFixed(2)}`
                        )}
                      </td>
                      <td className="py-2.5 px-3 flex gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => saveEditTotal(sale.id)}
                              className="px-2.5 py-1 bg-[#16A34A] text-[#FFFFFF] rounded-lg text-xs font-medium"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1 border border-[#E5E7EB] text-[#6B7280] rounded-lg text-xs"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditTotal(sale)}
                              className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                            >
                              Edit Total
                            </button>
                            <button
                              onClick={() => viewReceipt(sale.id)}
                              className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#0F766E] hover:bg-[#F9FAFB]"
                            >
                              View Receipt
                            </button>
                            <button
                              onClick={() => handleDeleteSale(sale.id)}
                              className="px-3 py-1 border border-[#DC2626] rounded-lg text-xs font-medium text-[#DC2626] hover:bg-[#F9FAFB]"
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSale && (
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
          <div className="flex justify-between items-start gap-2 mb-3">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                Receipt: {selectedSale.receiptNo}
              </h2>
              <p className="text-xs text-[#6B7280]">
                Cashier: {selectedSale.cashierName} | Date: {new Date(selectedSale.saleDate).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => setSelectedSale(null)}
              className="text-sm text-[#6B7280] hover:text-[#111827]"
            >
              Close
            </button>
          </div>

          <div className="overflow-x-auto mb-3">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-[#0F766E] text-[#FFFFFF]">
                  <th className="py-2.5 px-3">Barcode</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Grade</th>
                  <th className="py-2.5 px-3">Price</th>
                </tr>
              </thead>
              <tbody>
                {receiptItems.map((item) => (
                  <tr key={item.id} className="border-b border-[#E5E7EB]">
                    <td className="py-2.5 px-3 text-[#111827]">{item.barcode}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{item.category}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{item.grade}</td>
                    <td className="py-2.5 px-3 text-[#111827]">₱{Number(item.salePrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-right text-lg font-bold text-[#111827]">
            Total: ₱{Number(selectedSale.totalAmount).toFixed(2)}
          </p>
        </div>
      )}
    </div>
  );
}
