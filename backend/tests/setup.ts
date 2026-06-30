import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(dir, "..", ".env.test") });

process.env.NODE_ENV ??= "test";
process.env.DATABASE_URL ??=
  "postgresql://okr:okr@localhost:5432/okr_dashboard_test?schema=public";
process.env.JWT_SECRET ??= "test-jwt-secret-min-16-chars";
process.env.JWT_EXPIRES_IN ??= "7d";
process.env.CORS_ORIGIN ??= "http://localhost:5173";
process.env.PORT ??= "4000";
