import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, login, SEED_USERS } from "../helpers.js";

describe("RBAC — Users API", () => {
  it("employee cannot list users", async () => {
    const token = await login(SEED_USERS.employee);

    const res = await request(app)
      .get("/api/users")
      .set(bearer(token));

    expect(res.status).toBe(403);
  });

  it("admin can list users", async () => {
    const token = await login(SEED_USERS.admin);

    const res = await request(app)
      .get("/api/users")
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
  });

  it("admin can create a user", async () => {
    const token = await login(SEED_USERS.admin);
    const email = `created-${Date.now()}@example.com`;

    const res = await request(app)
      .post("/api/users")
      .set(bearer(token))
      .send({
        name: "Created User",
        email,
        password: "password123",
        role: "EMPLOYEE",
      });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe(email);
    expect(res.body.role).toBe("EMPLOYEE");
    expect(res.body.passwordHash).toBeUndefined();
  });
});
