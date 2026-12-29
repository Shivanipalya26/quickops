import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import type { Agent, Request } from "@/types";
import { runAssignment } from "@/lib/assignment/engine";

const agents: Agent[] = [
  {
    id: "A1",
    name: "Anika",
    skills: ["api", "ui"],
    capacity: 4,
  },
  {
    id: "A2",
    name: "Dev",
    skills: ["api", "data"],
    capacity: 5,
  },
  {
    id: "A3",
    name: "Mira",
    skills: ["ui", "data"],
    capacity: 3,
  },
];

function createRequest(overrides: Partial<Request> = {}): Request {
  return {
    id: "R101",
    title: "Test request",
    priority: 1,
    skill: "api",
    effortPoints: 2,
    createdAt: "2026-11-10T09:00:00.000Z",
    assignedAgentId: null,
    unassignedReason: null,
    ...overrides,
  };
}

describe("Assignment engine", () => {
  it("assigns a request to an agent with matching skills", () => {
    const result = runAssignment(agents, [createRequest()]);

    expect(result.assignedCount).toBe(1);
    expect(result.requests[0].assignedAgentId).toBe("A2");
  });

  it("returns no_matching_skill when no agent has the required skill", () => {
    const result = runAssignment(agents, [createRequest({ skill: "security" })]);

    expect(result.assignedCount).toBe(0);
    expect(result.requests[0].unassignedReason).toBe("no_matching_skill");
  });

  it("returns no_capacity when matching agents lack capacity", () => {
    const result = runAssignment(agents, [
      createRequest({
        skill: "api",
        effortPoints: 6,
      }),
    ]);

    expect(result.assignedCount).toBe(0);
    expect(result.requests[0].unassignedReason).toBe("no_capacity");
  });

  it("chooses the agent with the highest remaining capacity", () => {
    const result = runAssignment(agents, [
      createRequest({ skill: "api", effortPoints: 2 }),
    ]);

    expect(result.requests[0].assignedAgentId).toBe("A2");
  });

  it("breaks capacity ties using the lowest agent ID", () => {
    const tiedAgents: Agent[] = [
      {
        id: "A2",
        name: "Dev",
        skills: ["api"],
        capacity: 3,
      },
      {
        id: "A1",
        name: "Anika",
        skills: ["api"],
        capacity: 3,
      },
    ];

    const result = runAssignment(tiedAgents, [
      createRequest({ effortPoints: 1 }),
    ]);

    expect(result.requests[0].assignedAgentId).toBe("A1");
  });

  it("processes higher priority requests first", () => {
    const requests = [
      createRequest({
        id: "R102",
        priority: 2,
        effortPoints: 3,
      }),
      createRequest({
        id: "R101",
        priority: 1,
        effortPoints: 3,
      }),
    ];

    const result = runAssignment(agents, requests);

    expect(
      result.requests.find((r) => r.id === "R101")?.assignedAgentId
    ).toBe("A2");
    expect(
      result.requests.find((r) => r.id === "R102")?.assignedAgentId
    ).toBe("A1");
  });

  it("breaks request priority ties by createdAt ascending, then request ID ascending", () => {
    const singleAgent: Agent[] = [
      { id: "A1", name: "Anika", skills: ["api"], capacity: 3 },
    ];

    const requests = [
      createRequest({
        id: "R103",
        priority: 1,
        effortPoints: 2,
        createdAt: "2026-11-10T09:00:00.000Z",
      }),
      createRequest({
        id: "R102",
        priority: 1,
        effortPoints: 2,
        createdAt: "2026-11-10T09:00:00.000Z",
      }),
      createRequest({
        id: "R101",
        priority: 1,
        effortPoints: 2,
        createdAt: "2026-11-10T08:50:00.000Z",
      }),
    ];

    const result = runAssignment(singleAgent, requests);

    // R101 is earliest -> assigned; R102 and R103 lack capacity
    expect(
      result.requests.find((r) => r.id === "R101")?.assignedAgentId
    ).toBe("A1");
    expect(
      result.requests.find((r) => r.id === "R102")?.unassignedReason
    ).toBe("no_capacity");

    // When createdAt is tied, R102 beats R103
    const sameTimeResult = runAssignment(singleAgent, [
      requests[0],
      requests[1],
    ]);
    expect(
      sameTimeResult.requests.find((r) => r.id === "R102")?.assignedAgentId
    ).toBe("A1");
    expect(
      sameTimeResult.requests.find((r) => r.id === "R103")?.unassignedReason
    ).toBe("no_capacity");
  });

  it("does not change existing assignments on repeated runs", () => {
    const firstRun = runAssignment(agents, [createRequest()]);
    const secondRun = runAssignment(agents, firstRun.requests);

    expect(secondRun.assignedCount).toBe(0);
    expect(secondRun.requests).toEqual(firstRun.requests);
  });

  it("produces expected deterministic results for data/seed.json and is idempotent on rerun", () => {
    const seedPath = path.join(process.cwd(), "data", "seed.json");
    const seed = JSON.parse(readFileSync(seedPath, "utf-8")) as {
      agents: Agent[];
      requests: Omit<Request, "assignedAgentId" | "unassignedReason">[];
    };

    const initialRequests: Request[] = seed.requests.map((r) => ({
      ...r,
      assignedAgentId: null,
      unassignedReason: null,
    }));

    const firstRun = runAssignment(seed.agents, initialRequests);

    expect(firstRun.assignedCount).toBe(6);
    expect(firstRun.unassignedIds).toEqual(["R105", "R106", "R108"]);

    const byId = new Map(firstRun.requests.map((r) => [r.id, r]));
    expect(byId.get("R101")?.assignedAgentId).toBe("A2");
    expect(byId.get("R103")?.assignedAgentId).toBe("A3");
    expect(byId.get("R105")?.unassignedReason).toBe("no_matching_skill");
    expect(byId.get("R102")?.assignedAgentId).toBe("A1");
    expect(byId.get("R106")?.unassignedReason).toBe("no_capacity");
    expect(byId.get("R107")?.assignedAgentId).toBe("A1");
    expect(byId.get("R108")?.unassignedReason).toBe("no_capacity");
    expect(byId.get("R104")?.assignedAgentId).toBe("A2");
    expect(byId.get("R109")?.assignedAgentId).toBe("A2");

    const secondRun = runAssignment(seed.agents, firstRun.requests);
    expect(secondRun.assignedCount).toBe(0);
    expect(secondRun.requests).toEqual(firstRun.requests);
  });
});
