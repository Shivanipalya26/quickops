"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { filterAndSortRequests } from "@/lib/queue/helpers";
import type { AssignmentSummary, QueueData } from "@/types";
import SummaryCards from "./summary-cards";
import AgentList from "./agent-list";
import QueueFilters from "./queue-filters";
import RequestTable from "./request-table";
import RequestForm from "@/components/requests/request-form";

function formatAssignmentFeedback(summary: AssignmentSummary): string {
  const assignedPart = `Assigned ${summary.assignedCount} ${
    summary.assignedCount === 1 ? "request" : "requests"
  }.`;

  if (summary.unassignedReasons.length === 0) {
    return `${assignedPart} All requests are assigned.`;
  }

  const reasonDetails = summary.unassignedReasons
    .map((item) => `${item.id} (${item.reason})`)
    .join(", ");

  return `${assignedPart} ${summary.unassignedReasons.length} unassigned: ${reasonDetails}.`;
}

export default function Dashboard() {
  const [queue, setQueue] = useState<QueueData>({
    agents: [],
    requests: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [skillFilter, setSkillFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("priority");

  const fetchQueue = useCallback(async () => {
    try {
      const data = await apiRequest<QueueData>("/api/queue");
      setError(null);
      setQueue(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleAssignment() {
    try {
      setAssigning(true);
      setActionFeedback(null);

      const summary = await apiRequest<AssignmentSummary>("/api/assign", {
        method: "POST",
      });

      setActionFeedback({
        type: "success",
        message: formatAssignmentFeedback(summary),
      });

      await fetchQueue();
    } catch (err) {
      setActionFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setAssigning(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitialQueue() {
      try {
        const data = await apiRequest<QueueData>("/api/queue");
        if (active) {
          setError(null);
          setQueue(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitialQueue();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center px-6">
        <p className="text-sm text-slate-500">Loading queue...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen grid place-items-center px-6">
        <div className="space-y-3 text-center">
          <p className="text-sm text-rose-600">{error}</p>
          <button
            onClick={fetchQueue}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  const assignedCount = queue.requests.filter(
    (request) => request.assignedAgentId !== null
  ).length;
  const unassignedCount = queue.requests.length - assignedCount;

  const availableSkills = Array.from(
    new Set(queue.requests.map((request) => request.skill))
  );

  const visibleRequests = filterAndSortRequests(queue.requests, {
    searchTerm,
    priorityFilter,
    skillFilter,
    statusFilter,
    sortBy,
  });

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 md:px-12 md:py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-600">
              OPERATIONS MANAGEMENT
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              Ops Queue
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor requests and run deterministic agent assignments.
            </p>
          </div>

          <button
            onClick={handleAssignment}
            disabled={assigning}
            className="w-full rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {assigning ? "Assigning..." : "Run assignment"}
          </button>
        </header>

        {actionFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-sm ${
              actionFeedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {actionFeedback.message}
          </div>
        )}

        <SummaryCards
          total={queue.requests.length}
          assigned={assignedCount}
          unassigned={unassignedCount}
        />

        <AgentList agents={queue.agents} requests={queue.requests} />

        <RequestForm onCreated={fetchQueue} />

        <section className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Requests</h2>

            <QueueFilters
              searchTerm={searchTerm}
              onSearchTermChange={setSearchTerm}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              skillFilter={skillFilter}
              onSkillFilterChange={setSkillFilter}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              availableSkills={availableSkills}
            />
          </div>

          <RequestTable requests={visibleRequests} agents={queue.agents} />
        </section>
      </div>
    </main>
  );
}
