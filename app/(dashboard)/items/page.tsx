"use client";

import { useEffect, useState } from "react";

interface Bale {
  id: number;
  baleCode: string;
  category: string;
}

interface Item {
  id: number;
  baleId: number;
  baleCode: string;
  barcode: string;
  category: string;
  grade: string;
  price: number;
  status: string;
  sortedByName: string;
}

export default function ItemsPage () {
  const [items, setItems] = useState<Item[]>([]);
  const [bales, setBales] = useState<Bale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [filterStatus, setFilterStatus] = useState("");
  const [filterGrade, setFilterGrade] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterBaleId, setFilterBaleId] = useState("");
  const [searchBarcode, setSearchBarcode] = useState("");

  // Add item form
  const [baleId, setBaleId] = useState("");
  const [barcode, setBarcode] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("CLASS_A");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  // Edit item state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editGrade, setEditGrade] = useState("CLASS_A");
  const [editPrice, setEditPrice] = useState("");
  const [editStatus, setEditStatus] = useState("AVAILABLE");

  async function loadBales () {
    try {
      const res = await fetch("/api/bales");
      const data = await res.json();
      if (res.ok) {
        setBales(data.bales);
      }
    } catch {
      // Ignore bale dropdown error here; items error will show if needed
    }
  }

  async function loadItems () {
    setError("");
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set("status", filterStatus);
      if (filterGrade) params.set("grade", filterGrade);
      if (filterCategory) params.set("category", filterCategory);
      if (filterBaleId) params.set("baleId", filterBaleId);
      if (searchBarcode) params.set("barcode", searchBarcode);

      const res = await fetch(`/api/items?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load items");
        return;
      }
      setItems(data.items);
    } catch {
      setError("Failed to load items");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBales();
    loadItems();
  }, []);

  async function handleAddItem (e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baleId: Number(baleId),
          barcode,
          category,
          grade,
          price: Number(price),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add item");
        return;
      }

      setBarcode("");
      setPrice("");
      await loadItems();
    } catch {
      setError("Failed to add item");
    } finally {
      setSaving(false);
    }
  }

  function startEdit (item: Item) {
    setEditingId(item.id);
    setEditGrade(item.grade);
    setEditPrice(String(item.price));
    setEditStatus(item.status);
  }

  async function handleSaveEdit (id: number) {
    setError("");
    try {
      const res = await fetch("/api/items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          grade: editGrade,
          price: Number(editPrice),
          status: editStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update item");
        return;
      }

      setEditingId(null);
      await loadItems();
    } catch {
      setError("Failed to update item");
    }
  }

  async function handleDeleteItem (id: number) {
    if (!confirm("Remove this item?")) return;
    setError("");

    try {
      const res = await fetch(`/api/items?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to remove item");
        return;
      }
      await loadItems();
    } catch {
      setError("Failed to remove item");
    }
  }

  function getStatusColor (status: string) {
    if (status === "AVAILABLE") return "text-[#16A34A] font-medium";
    if (status === "SOLD") return "text-[#0F766E] font-medium";
    if (status === "DAMAGED") return "text-[#DC2626] font-medium";
    return "text-[#D97706] font-medium";
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading items...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Items</h1>
        <p className="text-sm text-[#6B7280] mt-1">Sort items from bales, assign barcodes, and manage prices</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleAddItem}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Bale</label>
          <select
            value={baleId}
            onChange={(e) => setBaleId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">Select bale</option>
            {bales.map((b) => (
              <option key={b.id} value={b.id}>
                {b.baleCode} ({b.category})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Barcode</label>
          <input
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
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
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Grade</label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="PREMIUM">PREMIUM</option>
            <option value="CLASS_A">CLASS_A</option>
            <option value="CLASS_B">CLASS_B</option>
            <option value="REJECT">REJECT</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Price (₱)</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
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
          {saving ? "Adding..." : "Add Item"}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Search Barcode</label>
          <input
            type="text"
            value={searchBarcode}
            onChange={(e) => setSearchBarcode(e.target.value)}
            placeholder="Barcode..."
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">All</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="SOLD">SOLD</option>
            <option value="DAMAGED">DAMAGED</option>
            <option value="PULL_OUT">PULL_OUT</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Grade</label>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">All</option>
            <option value="PREMIUM">PREMIUM</option>
            <option value="CLASS_A">CLASS_A</option>
            <option value="CLASS_B">CLASS_B</option>
            <option value="REJECT">REJECT</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Category</label>
          <input
            type="text"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            placeholder="Category..."
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Bale</label>
          <select
            value={filterBaleId}
            onChange={(e) => setFilterBaleId(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="">All</option>
            {bales.map((b) => (
              <option key={b.id} value={b.id}>
                {b.baleCode}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={loadItems}
          className="py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
        >
          Filter
        </button>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead>
              <tr className="bg-[#0F766E] text-[#FFFFFF]">
                <th className="py-2.5 px-3">Barcode</th>
                <th className="py-2.5 px-3">Bale</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Grade</th>
                <th className="py-2.5 px-3">Price</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Sorted By</th>
                <th className="py-2.5 px-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <tr key={item.id} className="border-b border-[#E5E7EB]">
                    <td className="py-2.5 px-3 text-[#111827] font-medium">{item.barcode}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{item.baleCode}</td>
                    <td className="py-2.5 px-3 text-[#111827]">{item.category}</td>
                    <td className="py-2.5 px-3">
                      {isEditing ? (
                        <select
                          value={editGrade}
                          onChange={(e) => setEditGrade(e.target.value)}
                          className="px-2 py-1 border border-[#E5E7EB] rounded text-xs bg-[#FFFFFF]"
                        >
                          <option value="PREMIUM">PREMIUM</option>
                          <option value="CLASS_A">CLASS_A</option>
                          <option value="CLASS_B">CLASS_B</option>
                          <option value="REJECT">REJECT</option>
                        </select>
                      ) : (
                        item.grade
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-24 px-2 py-1 border border-[#E5E7EB] rounded text-xs"
                        />
                      ) : (
                        `₱${Number(item.price).toFixed(2)}`
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="px-2 py-1 border border-[#E5E7EB] rounded text-xs bg-[#FFFFFF]"
                        >
                          <option value="AVAILABLE">AVAILABLE</option>
                          <option value="DAMAGED">DAMAGED</option>
                          <option value="PULL_OUT">PULL_OUT</option>
                          <option value="SOLD">SOLD</option>
                        </select>
                      ) : (
                        <span className={getStatusColor(item.status)}>{item.status}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#6B7280]">{item.sortedByName}</td>
                    <td className="py-2.5 px-3">
                      {isEditing ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveEdit(item.id)}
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
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(item)}
                            className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="px-3 py-1 border border-[#DC2626] rounded-lg text-xs font-medium text-[#DC2626] hover:bg-[#F9FAFB]"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
