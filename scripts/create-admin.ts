import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

// Load .env.local so this script can read DB settings when run from the terminal
function loadEnvFile () {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function createAdmin () {
  loadEnvFile();

  const username = process.argv[2];
  const password = process.argv[3];
  const fullName = process.argv[4];

  if (!username || !password || !fullName) {
    console.log('Usage: npx tsx scripts/create-admin.ts <username> <password> "<fullName>"');
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
  });

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    await connection.execute(
      "INSERT INTO User (fullName, username, passwordHash, role, isActive) VALUES (?, ?, ?, 'ADMIN', TRUE)",
      [fullName, username, passwordHash]
    );

    console.log("Admin user created:", username);
  } catch (err: any) {
    console.error("Failed to create admin:", err.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

createAdmin();
