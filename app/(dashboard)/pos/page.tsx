"use client";

import { useState } from "react";

interface CartItem {
  id: number;
  barcode: string;
  category: string;
  grade: string;
  price: number;
}

export default function PosPage() {
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customTotal, setCustomTotal] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAddBarcode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmed = barcode.trim();
    if (!trimmed) return;

    if (cart.some((item) => item.barcode === trimmed)) {
      setError("Item is already in the cart");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/pos/checkout?barcode=${encodeURIComponent(trimmed)}`,
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Item not found");
        return;
      }

      setCart([...cart, data.item]);
      setBarcode("");
    } catch {
      setError("Failed to look up barcode");
    } finally {
      setLoading(false);
    }
  }

  function removeFromCart(id: number) {
    setCart(cart.filter((item) => item.id !== id));
  }

  async function handleCheckout() {
    if (cart.length === 0) return;
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIds: cart.map((item) => item.id),
          totalAmount: customTotal !== "" ? Number(customTotal) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout failed");
        return;
      }

      setSuccess(
        `Sale complete! Receipt: ${data.receiptNo} (Total: ₱${Number(data.totalAmount).toFixed(2)})`,
      );
      setCart([]);
      setCustomTotal("");
    } catch {
      setError("Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  const originalTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">POS</h1>
        <p className="text-sm text-[#6B7280] mt-1">
          Scan or type item barcodes to check out
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg border border-[#16A34A] text-sm text-[#16A34A] bg-[#FFFFFF]">
          {success}
        </div>
      )}

      <form
        onSubmit={handleAddBarcode}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          placeholder="Scan or type barcode..."
          autoFocus
          className="flex-1 px-3 py-2.5 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
        />
        <button
          type="submit"
          disabled={loading}
          className="py-2.5 px-5 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
        >
          {loading ? "Checking..." : "Add to Cart"}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
        <h2 className="text-lg font-semibold text-[#111827] mb-3">
          Cart ({cart.length} items)
        </h2>

        {cart.length === 0 ? (
          <p className="text-sm text-[#6B7280] mb-4">Cart is empty.</p>
        ) : (
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-[#0F766E] text-[#FFFFFF]">
                  <th className="py-2.5 px-3">Barcode</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Grade</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.id} className="border-b border-[#E5E7EB]">
                    <td className="py-2.5 px-3 text-[#111827] font-medium">
                      {item.barcode}
                    </td>
                    <td className="py-2.5 px-3 text-[#111827]">
                      {item.category}
                    </td>
                    <td className="py-2.5 px-3 text-[#111827]">{item.grade}</td>
                    <td className="py-2.5 px-3 text-[#111827]">
                      ₱{Number(item.price).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs font-medium text-[#DC2626]"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 border-t border-[#E5E7EB] pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div>
              <p className="text-xs text-[#6B7280]">Original Total</p>
              <p className="text-xl font-bold text-[#111827]">
                ₱{originalTotal.toFixed(2)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Final Total / Tawad (₱)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={customTotal}
                onChange={(e) => setCustomTotal(e.target.value)}
                placeholder={originalTotal.toFixed(2)}
                className="w-40 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
              />
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full sm:w-auto py-2.5 px-6 bg-[#16A34A] text-[#FFFFFF] font-medium rounded-lg disabled:opacity-50"
          >
            {loading ? "Processing..." : "Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
