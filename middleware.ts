import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Which roles can visit each page
const roleRules: Record<string, string[]> = {
  "/dashboard": ["ADMIN"],
  "/users": ["ADMIN"],
  "/suppliers": ["ADMIN"],
  "/bales": ["ADMIN"],
  "/items": ["ADMIN", "SORTER"],
  "/pos": ["CASHIER"],
  "/sales": ["ADMIN", "CASHIER"],
  "/stock-count": ["ADMIN", "CASHIER"],
};

function getHomePage (role: string): string {
  if (role === "ADMIN") return "/dashboard";
  if (role === "SORTER") return "/items";
  if (role === "CASHIER") return "/pos";
  return "/login";
}

export async function middleware (req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const token = req.cookies.get("token")?.value;

  let userRole: string | null = null;

  if (token && process.env.JWT_SECRET) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      userRole = String(payload.role);
    } catch {
      userRole = null;
    }
  }

  // Redirect root path to login or the user's home page
  if (pathname === "/") {
    if (!userRole) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.redirect(new URL(getHomePage(userRole), req.url));
  }

  // If already logged in, keep them out of /login
  if (pathname === "/login") {
    if (userRole) {
      return NextResponse.redirect(new URL(getHomePage(userRole), req.url));
    }
    return NextResponse.next();
  }

  // Check if the requested page is protected
  const matchedPath = Object.keys(roleRules).find((path) => pathname.startsWith(path));

  if (!matchedPath) {
    return NextResponse.next();
  }

  if (!userRole) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const allowedRoles = roleRules[matchedPath];
  if (!allowedRoles.includes(userRole)) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*", "/users/:path*", "/suppliers/:path*", "/bales/:path*", "/items/:path*", "/pos/:path*", "/sales/:path*", "/stock-count/:path*"],
};
