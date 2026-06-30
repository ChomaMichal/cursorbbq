import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

export default async function globalSetup() {
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL ??=
    "postgresql://okr:okr@localhost:5432/okr_dashboard_test?schema=public";
  process.env.JWT_SECRET ??= "test-jwt-secret-min-16-chars";
  process.env.JWT_EXPIRES_IN ??= "7d";
  process.env.CORS_ORIGIN ??= "http://localhost:5173";

  execSync("npx prisma migrate deploy", {
    cwd: backendRoot,
    stdio: "inherit",
    env: process.env,
  });

  execSync("npx tsx src/db/seed.ts", {
    cwd: backendRoot,
    stdio: "inherit",
    env: process.env,
  });
}

export async function teardown() {
  const { prisma } = await import("../src/db/client.js");
  await prisma.$disconnect();
}
