import { describe, expect, it } from "vitest";
import { getEffectivePermissions } from "../../src/lib/permissions.js";
import { prisma } from "../../src/db/client.js";
import { SEED_USERS } from "../helpers.js";

describe("getEffectivePermissions", () => {
  it("returns admin permissions for admin user", async () => {
    const admin = await prisma.user.findUnique({
      where: { email: SEED_USERS.admin },
    });
    expect(admin).toBeTruthy();

    const perms = await getEffectivePermissions(admin!.id);
    expect(perms).toContain("user:manage");
    expect(perms).toContain("okr:read:all");
  });

  it("returns employee base permissions without admin grants", async () => {
    const employee = await prisma.user.findUnique({
      where: { email: SEED_USERS.employee },
    });
    expect(employee).toBeTruthy();

    const perms = await getEffectivePermissions(employee!.id);
    expect(perms).toContain("okr:create");
    expect(perms).not.toContain("user:manage");
  });

  it("returns empty array for unknown user", async () => {
    const perms = await getEffectivePermissions("nonexistent-user-id");
    expect(perms).toEqual([]);
  });
});
