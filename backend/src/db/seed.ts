import bcrypt from "bcrypt";
import { CycleStatus, Role } from "@prisma/client";
import { prisma } from "./client.js";

const DEMO_PASSWORD = "password";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@example.com" },
    update: {},
    create: {
      name: "Manager User",
      email: "manager@example.com",
      passwordHash,
      role: Role.MANAGER,
    },
  });

  const team = await prisma.team.upsert({
    where: { id: "seed-team-eng" },
    update: {},
    create: {
      id: "seed-team-eng",
      name: "Engineering",
      managerId: manager.id,
    },
  });

  await prisma.user.update({
    where: { id: manager.id },
    data: { teamId: team.id },
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@example.com" },
    update: {},
    create: {
      name: "Employee User",
      email: "employee@example.com",
      passwordHash,
      role: Role.EMPLOYEE,
      teamId: team.id,
    },
  });

  const cycle = await prisma.cycle.upsert({
    where: {
      quarter_year: { quarter: 3, year: 2026 },
    },
    update: {},
    create: {
      name: "Q3 2026",
      quarter: 3,
      year: 2026,
      startDate: new Date("2026-07-01"),
      endDate: new Date("2026-09-30"),
      status: CycleStatus.ACTIVE,
    },
  });

  console.log("Seed complete:", {
    admin: admin.email,
    manager: manager.email,
    employee: employee.email,
    team: team.name,
    cycle: cycle.name,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
