import "./globals.css";

export const metadata = {
  title: "Ukay-Ukay POS",
  description: "Simple Ukay-Ukay Inventory and POS System",
};

export default function RootLayout ({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F9FAFB] text-[#111827]">{children}</body>
    </html>
  );
}
