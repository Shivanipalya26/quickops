export type Skill = "api" | "ui" | "data" | "security";

export type Priority = 1 | 2 | 3;

export type UnassignedReason = "no_matching_skill" | "no_capacity";

export interface Agent {
  id: string;
  name: string;
  skills: Skill[];
  capacity: number;
}

export interface Request {
  id: string;
  title: string;
  priority: Priority;
  skill: Skill;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface QueueData {
  agents: Agent[];
  requests: Request[];
}

export interface AssignmentSummary {
  assignedCount: number;
  unassignedIds: string[];
  unassignedReasons: {
    id: string;
    reason: UnassignedReason | "unknown";
  }[];
}
