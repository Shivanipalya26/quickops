import { readFileSync } from "node:fs";
import path from "node:path";
import db from "./index";
import type { Agent, Priority, Skill } from "@/types";

interface SeedRequest {
  id: string;
  title: string;
  priority: Priority;
  skill: Skill;
  effortPoints: number;
  createdAt: string;
}

interface SeedData {
  agents: Agent[];
  requests: SeedRequest[];
}

function loadSeedData(): SeedData {
  const seedPath = path.join(process.cwd(), "data", "seed.json");
  const raw = readFileSync(seedPath, "utf-8");
  return JSON.parse(raw) as SeedData;
}

const seedTransaction = db.transaction(() => {
  const existingAgents = db
    .prepare("SELECT COUNT(*) AS count FROM agents")
    .get() as { count: number };

  if (existingAgents.count > 0) {
    return false;
  }

  const { agents, requests } = loadSeedData();

  const insertAgent = db.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `);

  const insertRequest = db.prepare(`
    INSERT INTO requests (
      id,
      title,
      priority,
      skill,
      effort_points,
      created_at,
      assigned_agent_id,
      unassigned_reason
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const agent of agents) {
    insertAgent.run(
      agent.id,
      agent.name,
      JSON.stringify(agent.skills),
      agent.capacity
    );
  }

  for (const request of requests) {
    insertRequest.run(
      request.id,
      request.title,
      request.priority,
      request.skill,
      request.effortPoints,
      request.createdAt,
      null,
      null
    );
  }

  return true;
});

export function ensureSeeded(): boolean {
  return seedTransaction();
}

export default function seed(): void {
  ensureSeeded();
}
