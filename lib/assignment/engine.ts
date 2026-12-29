import type { Agent, Request } from "@/types";

export interface AssignmentResult {
  requests: Request[];
  assignedCount: number;
  unassignedIds: string[];
  remainingCapacity: Record<string, number>;
}

export function compareIds(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function compareTimestamps(a: string, b: string): number {
  const timeA = Date.parse(a);
  const timeB = Date.parse(b);

  if (Number.isFinite(timeA) && Number.isFinite(timeB)) {
    return timeA - timeB;
  }

  return compareIds(a, b);
}

export function runAssignment(
  agents: Agent[],
  requests: Request[]
): AssignmentResult {
  const remainingCapacity: Record<string, number> = {};

  for (const agent of agents) {
    remainingCapacity[agent.id] = agent.capacity;
  }

  for (const request of requests) {
    if (request.assignedAgentId !== null) {
      const agentId = request.assignedAgentId;
      if (remainingCapacity[agentId] !== undefined) {
        remainingCapacity[agentId] -= request.effortPoints;
      }
    }
  }

  const updatedRequests = requests.map((request) => ({ ...request }));

  const unassignedRequests = updatedRequests
    .filter((request) => request.assignedAgentId === null)
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }

      const dateDifference = compareTimestamps(a.createdAt, b.createdAt);
      if (dateDifference !== 0) {
        return dateDifference;
      }

      return compareIds(a.id, b.id);
    });

  let assignedCount = 0;
  const unassignedIds: string[] = [];

  for (const request of unassignedRequests) {
    const matchingAgents = agents.filter((agent) =>
      agent.skills.includes(request.skill)
    );

    if (matchingAgents.length === 0) {
      request.unassignedReason = "no_matching_skill";
      unassignedIds.push(request.id);
      continue;
    }

    const eligibleAgents = matchingAgents.filter(
      (agent) => remainingCapacity[agent.id] >= request.effortPoints
    );

    if (eligibleAgents.length === 0) {
      request.unassignedReason = "no_capacity";
      unassignedIds.push(request.id);
      continue;
    }

    eligibleAgents.sort((a, b) => {
      const remainingAfterA = remainingCapacity[a.id] - request.effortPoints;
      const remainingAfterB = remainingCapacity[b.id] - request.effortPoints;

      if (remainingAfterB !== remainingAfterA) {
        return remainingAfterB - remainingAfterA;
      }

      return compareIds(a.id, b.id);
    });

    const selectedAgent = eligibleAgents[0];
    request.assignedAgentId = selectedAgent.id;
    request.unassignedReason = null;
    remainingCapacity[selectedAgent.id] -= request.effortPoints;
    assignedCount++;
  }

  return {
    requests: updatedRequests,
    assignedCount,
    unassignedIds,
    remainingCapacity,
  };
}
