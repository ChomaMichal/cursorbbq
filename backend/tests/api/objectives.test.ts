import { describe, expect, it } from "vitest";
import request from "supertest";
import { app, bearer, login, SEED_USERS } from "../helpers.js";

describe("OKR API — objectives and key results", () => {
  it("admin can create objective with key result and check-in", async () => {
    const token = await login(SEED_USERS.admin);

    const cyclesRes = await request(app)
      .get("/api/cycles")
      .set(bearer(token));
    expect(cyclesRes.status).toBe(200);
    const cycleId = cyclesRes.body[0]?.id;
    expect(cycleId).toBeTruthy();

    const meRes = await request(app)
      .get("/api/auth/me")
      .set(bearer(token));
    const ownerUserId = meRes.body.id;

    const objectiveRes = await request(app)
      .post("/api/objectives")
      .set(bearer(token))
      .send({
        title: `Test objective ${Date.now()}`,
        description: "Regression test objective",
        level: "COMPANY",
        ownerUserId,
        cycleId,
        status: "ON_TRACK",
      });

    expect(objectiveRes.status).toBe(201);
    expect(objectiveRes.body.title).toContain("Test objective");
    const objectiveId = objectiveRes.body.id;

    const listRes = await request(app)
      .get("/api/objectives")
      .set(bearer(token));
    expect(listRes.status).toBe(200);
    expect(listRes.body.some((o: { id: string }) => o.id === objectiveId)).toBe(
      true,
    );

    const krRes = await request(app)
      .post("/api/key-results")
      .set(bearer(token))
      .send({
        objectiveId,
        title: "Grow active users",
        startValue: 0,
        targetValue: 100,
        currentValue: 25,
      });

    expect(krRes.status).toBe(201);
    expect(krRes.body.progress).toBe(25);
    const keyResultId = krRes.body.id;

    const checkInRes = await request(app)
      .post("/api/check-ins")
      .set(bearer(token))
      .send({
        keyResultId,
        value: 50,
        note: "Mid-quarter update",
      });

    expect(checkInRes.status).toBe(201);
    expect(checkInRes.body.value).toBe(50);

    const krListRes = await request(app)
      .get("/api/key-results")
      .query({ objectiveId })
      .set(bearer(token));
    expect(krListRes.status).toBe(200);
    expect(krListRes.body[0].currentValue).toBe(50);
    expect(krListRes.body[0].progress).toBe(50);

    const commentRes = await request(app)
      .post("/api/comments")
      .set(bearer(token))
      .send({
        objectiveId,
        body: "Looking good so far",
      });

    expect(commentRes.status).toBe(201);
    expect(commentRes.body.body).toBe("Looking good so far");

    const commentsListRes = await request(app)
      .get("/api/comments")
      .query({ objectiveId })
      .set(bearer(token));
    expect(commentsListRes.status).toBe(200);
    expect(commentsListRes.body.length).toBeGreaterThanOrEqual(1);
  });

  it("employee can create individual objective", async () => {
    const token = await login(SEED_USERS.employee);

    const cyclesRes = await request(app)
      .get("/api/cycles")
      .set(bearer(token));
    const cycleId = cyclesRes.body[0]?.id;

    const meRes = await request(app)
      .get("/api/auth/me")
      .set(bearer(token));

    const res = await request(app)
      .post("/api/objectives")
      .set(bearer(token))
      .send({
        title: `Employee objective ${Date.now()}`,
        level: "INDIVIDUAL",
        ownerUserId: meRes.body.id,
        cycleId,
      });

    expect(res.status).toBe(201);
    expect(res.body.level).toBe("INDIVIDUAL");
  });
});
