import db from "@/lib/db";
import type { Agent } from "@/types";

interface AgentRow {
  id: string;
  name: string;
  skills: string;
  capacity: number;
}

export function getAllAgents(): Agent[] {
  const rows = db
    .prepare("SELECT * FROM agents ORDER BY id ASC")
    .all() as AgentRow[];

  return rows.map((row) => ({
    ...row,
    skills: JSON.parse(row.skills) as Agent["skills"],
  }));
}