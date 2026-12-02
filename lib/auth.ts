import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export interface CurrentUser {
  id: number;
  username: string;
  fullName: string;
  role: string;
}

function getSecretKey () {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  return new TextEncoder().encode(secret);
}

// Hash a plain text password before saving to the database
export async function hashPassword (password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

// Compare a plain text password with the stored hash
export async function checkPassword (password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Create a signed JWT token that expires in 1 day
export async function createToken (user: CurrentUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(getSecretKey());
}

// Verify a JWT token and return the user data, or null if invalid
export async function readToken (token: string): Promise<CurrentUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      id: Number(payload.id),
      username: String(payload.username),
      fullName: String(payload.fullName),
      role: String(payload.role),
    };
  } catch {
    return null;
  }
}

// Read the logged-in user from the httpOnly cookie
export async function getCurrentUser (): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  return readToken(token);
}
