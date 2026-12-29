import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("SQLite persistence & assignment service", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("QUICKOPS_DB_PATH", ":memory:");
    const globalForDb = globalThis as typeof globalThis & { db?: unknown };
    delete globalForDb.db;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("seeds agents and requests idempotently on first run", async () => {
    const { ensureSeeded } = await import("@/lib/db/seed");
    const { getAllAgents } = await import("@/lib/repositories/agent.repository");
    const { getAllRequests } = await import("@/lib/repositories/request.repository");

    expect(ensureSeeded()).toBe(true);
    expect(ensureSeeded()).toBe(false);

    expect(getAllAgents()).toHaveLength(3);
    expect(getAllRequests()).toHaveLength(9);
  });

  it("persists assignments and remains idempotent on a second run", async () => {
    const { ensureSeeded } = await import("@/lib/db/seed");
    const { assignRequests } = await import("@/lib/assignment/service");
    const { createRequest, getAllRequests } = await import(
      "@/lib/repositories/request.repository"
    );

    ensureSeeded();

    const firstRun = assignRequests();
    expect(firstRun.assignedCount).toBe(6);
    expect(firstRun.unassignedIds).toEqual(["R105", "R106", "R108"]);

    const snapshotAfterFirst = getAllRequests();

    const secondRun = assignRequests();
    expect(secondRun.assignedCount).toBe(0);
    expect(secondRun.unassignedIds).toEqual(["R105", "R106", "R108"]);
    expect(getAllRequests()).toEqual(snapshotAfterFirst);

    // Adding a new security request after assignment leaves existing assignments untouched
    const created = createRequest({
      title: "Audit IAM roles",
      priority: 1,
      skill: "security",
      effortPoints: 2,
    });
    expect(created.id).toMatch(/^R-/);
    expect(created.assignedAgentId).toBeNull();

    const thirdRun = assignRequests();
    expect(thirdRun.assignedCount).toBe(0);
    expect(thirdRun.unassignedReasons).toContainEqual({
      id: created.id,
      reason: "no_matching_skill",
    });
  });
});
