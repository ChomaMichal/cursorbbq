import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, login, SEED_USERS } from "../helpers.js";

describe("Auth API", () => {
  it("POST /api/auth/login succeeds for seeded admin", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: SEED_USERS.admin, password: "password" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf("string");
    expect(res.body.user.email).toBe(SEED_USERS.admin);
    expect(res.body.user.role).toBe("ADMIN");
    expect(res.body.user.permissions).toContain("user:manage");
  });

  it("POST /api/auth/login rejects invalid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: SEED_USERS.admin, password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid credentials");
  });

  it("GET /api/auth/me returns current user profile", async () => {
    const token = await login(SEED_USERS.manager);

    const res = await request(app)
      .get("/api/auth/me")
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(SEED_USERS.manager);
    expect(res.body.role).toBe("MANAGER");
    expect(res.body.permissions).toContain("okr:update:team");
  });

  it("GET /api/auth/me rejects missing token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("POST /api/auth/register creates employee account", async () => {
    const email = `newuser-${Date.now()}@example.com`;

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "New User",
        email,
        password: "password123",
      });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf("string");
    expect(res.body.user.email).toBe(email);
    expect(res.body.user.role).toBe("EMPLOYEE");
  });
});
