"use client";

import Link from "next/link";

export default function UnauthorizedPage () {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg p-6 max-w-sm w-full text-center">
        <h1 className="text-xl font-bold text-[#DC2626] mb-2">Access Denied</h1>
        <p className="text-sm text-[#6B7280] mb-4">
          You do not have permission to view this page.
        </p>
        <Link
          href="/"
          className="inline-block py-2 px-4 bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF] text-sm rounded"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
