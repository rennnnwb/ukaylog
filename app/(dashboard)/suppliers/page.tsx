"use client";

import { useEffect, useState } from "react";

interface Supplier {
  id: number;
  name: string;
  address: string;
  contactPerson: string;
  phone: string;
}

export default function SuppliersPage () {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadSuppliers () {
    setError("");
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load suppliers");
        return;
      }
      setSuppliers(data.suppliers);
    } catch {
      setError("Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, []);

  function startEdit (s: Supplier) {
    setEditingId(s.id);
    setName(s.name);
    setAddress(s.address || "");
    setContactPerson(s.contactPerson || "");
    setPhone(s.phone || "");
  }

  function resetForm () {
    setEditingId(null);
    setName("");
    setAddress("");
    setContactPerson("");
    setPhone("");
  }

  async function handleSubmit (e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId
        ? { id: editingId, name, address, contactPerson, phone }
        : { name, address, contactPerson, phone };

      const res = await fetch("/api/suppliers", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save supplier");
        return;
      }

      resetForm();
      await loadSuppliers();
    } catch {
      setError("Failed to save supplier");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete (id: number) {
    if (!confirm("Remove this supplier?")) return;
    setError("");

    try {
      const res = await fetch(`/api/suppliers?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to remove supplier");
        return;
      }
      if (editingId === id) {
        resetForm();
      }
      await loadSuppliers();
    } catch {
      setError("Failed to remove supplier");
    }
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading suppliers...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Suppliers</h1>
        <p className="text-sm text-[#6B7280] mt-1">Manage your bale suppliers</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Contact Person</label>
          <input
            type="text"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
          >
            {saving ? "Saving..." : editingId ? "Update" : "Add"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="py-2 px-3 border border-[#E5E7EB] text-sm text-[#6B7280] rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead>
              <tr className="bg-[#0F766E] text-[#FFFFFF]">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Address</th>
                <th className="py-2.5 px-3">Contact Person</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id} className="border-b border-[#E5E7EB]">
                  <td className="py-2.5 px-3 text-[#111827] font-medium">{s.name}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{s.address}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{s.contactPerson}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{s.phone}</td>
                  <td className="py-2.5 px-3 flex gap-2">
                    <button
                      onClick={() => startEdit(s)}
                      className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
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
    </div>
  );
}
