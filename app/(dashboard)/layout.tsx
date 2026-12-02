"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface UserInfo {
  id: number;
  fullName: string;
  username: string;
  role: string;
}

export default function DashboardLayout ({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    async function loadUser () {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      } catch {
        setError("Failed to load user");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [router]);

  async function handleLogout () {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  function getMenuLinks (role: string) {
    if (role === "ADMIN") {
      return [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/users", label: "Users" },
        { href: "/suppliers", label: "Suppliers" },
        { href: "/bales", label: "Bales" },
        { href: "/items", label: "Items" },
        { href: "/sales", label: "Sales" },
        { href: "/stock-count", label: "Stock Count" },
      ];
    }

    if (role === "SORTER") {
      return [{ href: "/items", label: "Items" }];
    }

    return [
      { href: "/pos", label: "POS" },
      { href: "/sales", label: "Sales" },
      { href: "/stock-count", label: "Stock Count" },
    ];
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <p className="text-[#DC2626]">{error}</p>
      </div>
    );
  }

  const links = user ? getMenuLinks(user.role) : [];

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-[#111827] text-[#FFFFFF] px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#FFFFFF]">Ukay-Ukay POS</h1>
          {user && (
            <p className="text-xs text-[#E5E7EB]">
              {user.fullName} · {user.role}
            </p>
          )}
        </div>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="px-3 py-1.5 bg-[#0F766E] rounded-lg text-sm font-medium text-[#FFFFFF]"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#111827] border-t border-[#6B7280] px-4 py-3 space-y-1">
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={
                  isActive
                    ? "block px-3 py-2.5 rounded-lg bg-[#0F766E] text-[#FFFFFF] text-sm font-medium"
                    : "block px-3 py-2.5 rounded-lg text-[#E5E7EB] hover:bg-[#115E59] text-sm"
                }
              >
                {link.label}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="w-full mt-2 py-2 px-3 rounded-lg bg-[#DC2626] text-sm font-medium text-[#FFFFFF] text-center"
          >
            Log Out
          </button>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#111827] text-[#FFFFFF] flex-col justify-between p-5 shrink-0">
        <div>
          <div className="mb-6 pb-4 border-b border-[#6B7280]">
            <h1 className="text-xl font-bold text-[#FFFFFF]">Ukay-Ukay POS</h1>
            <p className="text-xs text-[#E5E7EB] mt-0.5">Inventory &amp; Sales</p>
          </div>

          <nav className="space-y-1.5">
            {links.map((link) => {
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    isActive
                      ? "block px-3.5 py-2.5 rounded-lg bg-[#0F766E] text-[#FFFFFF] text-sm font-medium"
                      : "block px-3.5 py-2.5 rounded-lg text-[#E5E7EB] hover:bg-[#115E59] text-sm"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#6B7280] pt-4">
          {user && (
            <div className="mb-3">
              <p className="text-sm font-semibold text-[#FFFFFF]">{user.fullName}</p>
              <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded bg-[#0F766E] text-[#FFFFFF]">
                {user.role}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg bg-[#DC2626] text-sm font-medium text-[#FFFFFF] hover:opacity-90"
          >
            Log Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 max-w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
