import { describe, it, expect, afterAll } from "vitest";
import { prisma, resetDb } from "./helpers/db";

describe("test database", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("connects and can be reset", async () => {
    await resetDb();
    const result = await prisma.$queryRaw<{ ok: number }[]>`SELECT 1 as ok`;
    expect(result[0].ok).toBe(1);
  });
});