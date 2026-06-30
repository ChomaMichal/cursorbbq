import request from "supertest";
import { createApp } from "../src/app.js";

export const app = createApp();

export const DEMO_PASSWORD = "password";

export const SEED_USERS = {
  admin: "admin@example.com",
  manager: "manager@example.com",
  employee: "employee@example.com",
} as const;

export async function login(
  email: string,
  password = DEMO_PASSWORD,
): Promise<string> {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password });

  if (res.status !== 200) {
    throw new Error(`Login failed for ${email}: ${res.status} ${res.text}`);
  }

  return res.body.token as string;
}

export function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}
