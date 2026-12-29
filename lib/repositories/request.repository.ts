import { randomUUID } from "node:crypto";
import db from "@/lib/db";
import type { CreateRequestInput } from "@/lib/validation/request";
import type { Request } from "@/types";

interface RequestRow {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effort_points: number;
  created_at: string;
  assigned_agent_id: string | null;
  unassigned_reason: string | null;
}

function mapRowToRequest(row: RequestRow): Request {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority as Request["priority"],
    skill: row.skill as Request["skill"],
    effortPoints: row.effort_points,
    createdAt: row.created_at,
    assignedAgentId: row.assigned_agent_id,
    unassignedReason: row.unassigned_reason as Request["unassignedReason"],
  };
}

export function getAllRequests(): Request[] {
  const rows = db
    .prepare("SELECT * FROM requests ORDER BY id ASC")
    .all() as RequestRow[];

  return rows.map(mapRowToRequest);
}

export function createRequest(input: CreateRequestInput): Request {
  const id = `R-${randomUUID().slice(0, 8).toUpperCase()}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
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
  `).run(
    id,
    input.title,
    input.priority,
    input.skill,
    input.effortPoints,
    createdAt,
    null,
    null
  );

  return {
    id,
    title: input.title,
    priority: input.priority,
    skill: input.skill,
    effortPoints: input.effortPoints,
    createdAt,
    assignedAgentId: null,
    unassignedReason: null,
  };
}

export function updateRequestAssignment(request: Request): void {
  db.prepare(`
    UPDATE requests
    SET assigned_agent_id = ?,
        unassigned_reason = ?
    WHERE id = ?
  `).run(request.assignedAgentId, request.unassignedReason, request.id);
}
