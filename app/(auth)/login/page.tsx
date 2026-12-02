"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      if (data.user.role === "ADMIN") {
        router.push("/dashboard");
      } else if (data.user.role === "SORTER") {
        router.push("/items");
      } else {
        router.push("/pos");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  function fillCredentials(user: string, pass: string) {
    setUsername(user);
    setPassword(pass);
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#111827] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-lg overflow-hidden">
        <div className="bg-[#0F766E] px-6 py-5 text-[#FFFFFF]">
          <h1 className="text-2xl font-bold">Ukay-Ukay POS</h1>
          <p className="text-sm opacity-90 mt-0.5">Sign in to your account</p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3 py-2.5 border border-[#E5E7EB] rounded-lg text-[#111827] bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2.5 border border-[#E5E7EB] rounded-lg text-[#111827] bg-[#FFFFFF]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] font-medium rounded-lg"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E5E7EB]">
            <p className="text-xs font-semibold uppercase text-[#6B7280] mb-2">
              Demo Accounts (click to fill)
            </p>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => fillCredentials("admin", "admin123")}
                className="w-full text-left p-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#0F766E] flex justify-between items-center"
              >
                <span className="font-semibold text-[#0F766E]">ADMIN</span>
                <span className="text-[#111827]">admin / admin123</span>
              </button>

              <button
                type="button"
                onClick={() => fillCredentials("admin_juan", "qweqwe")}
                className="w-full text-left p-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#0F766E] flex justify-between items-center"
              >
                <span className="font-semibold text-[#D97706]">SORTER</span>
                <span className="text-[#111827]">admin_juan / qweqwe</span>
              </button>

              <button
                type="button"
                onClick={() => fillCredentials("admin_maria", "qweqwe")}
                className="w-full text-left p-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] hover:border-[#0F766E] flex justify-between items-center"
              >
                <span className="font-semibold text-[#16A34A]">CASHIER</span>
                <span className="text-[#111827]">admin_maria / qweqwe</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
