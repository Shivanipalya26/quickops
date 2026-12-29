import db from "@/lib/db";
import { runAssignment } from "./engine";
import { getAllAgents } from "@/lib/repositories/agent.repository";
import {
  getAllRequests,
  updateRequestAssignment,
} from "@/lib/repositories/request.repository";
import type { AssignmentSummary } from "@/types";

export function assignRequests(): AssignmentSummary {
  const assignTransaction = db.transaction((): AssignmentSummary => {
    const agents = getAllAgents();
    const requests = getAllRequests();

    const pendingIds = new Set(
      requests
        .filter((request) => request.assignedAgentId === null)
        .map((request) => request.id)
    );

    const result = runAssignment(agents, requests);

    for (const request of result.requests) {
      if (pendingIds.has(request.id)) {
        updateRequestAssignment(request);
      }
    }

    const unassignedRequests = result.requests.filter(
      (request) => request.assignedAgentId === null
    );

    return {
      assignedCount: result.assignedCount,
      unassignedIds: unassignedRequests.map((request) => request.id),
      unassignedReasons: unassignedRequests.map((request) => ({
        id: request.id,
        reason: request.unassignedReason ?? "unknown",
      })),
    };
  });

  return assignTransaction();
}
