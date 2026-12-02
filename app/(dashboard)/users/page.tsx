"use client";

import { useEffect, useState } from "react";

interface UserRow {
  id: number;
  fullName: string;
  username: string;
  role: string;
  isActive: number;
}

export default function UsersPage () {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CASHIER");
  const [saving, setSaving] = useState(false);

  async function loadUsers () {
    setError("");
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load users");
        return;
      }
      setUsers(data.users);
    } catch {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreate (e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create user");
        return;
      }

      setFullName("");
      setUsername("");
      setPassword("");
      setRole("CASHIER");
      await loadUsers();
    } catch {
      setError("Failed to create user");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive (u: UserRow) {
    setError("");
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, isActive: !u.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update user");
        return;
      }
      await loadUsers();
    } catch {
      setError("Failed to update user");
    }
  }

  if (loading) {
    return <p className="text-[#6B7280]">Loading users...</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Users</h1>
        <p className="text-sm text-[#6B7280] mt-1">Create and manage employee accounts</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-[#DC2626] text-sm text-[#DC2626] bg-[#FFFFFF]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm text-[#111827] bg-[#FFFFFF]"
          >
            <option value="CASHIER">CASHIER</option>
            <option value="SORTER">SORTER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm font-medium rounded-lg"
        >
          {saving ? "Adding..." : "Add User"}
        </button>
      </form>

      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl shadow-sm p-4 md:p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead>
              <tr className="bg-[#0F766E] text-[#FFFFFF]">
                <th className="py-2.5 px-3">Full Name</th>
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#E5E7EB]">
                  <td className="py-2.5 px-3 text-[#111827] font-medium">{u.fullName}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{u.username}</td>
                  <td className="py-2.5 px-3 text-[#111827]">{u.role}</td>
                  <td className="py-2.5 px-3">
                    <span className={u.isActive ? "text-[#16A34A] font-medium" : "text-[#DC2626] font-medium"}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      onClick={() => handleToggleActive(u)}
                      className="px-3 py-1 border border-[#E5E7EB] rounded-lg text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                    >
                      {u.isActive ? "Deactivate" : "Activate"}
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
