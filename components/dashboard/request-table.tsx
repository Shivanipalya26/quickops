import type { Agent, Priority, Request, UnassignedReason } from "@/types";

interface RequestTableProps {
  requests: Request[];
  agents: Agent[];
}

const PRIORITY_LABELS: Record<Priority, { label: string; className: string }> = {
  1: {
    label: "P1 · High",
    className: "bg-rose-50 text-rose-700",
  },
  2: {
    label: "P2 · Medium",
    className: "bg-amber-50 text-amber-700",
  },
  3: {
    label: "P3 · Low",
    className: "bg-slate-100 text-slate-700",
  },
};

function formatReason(reason: UnassignedReason | null): string {
  if (reason === "no_matching_skill") {
    return "No matching skill";
  }
  if (reason === "no_capacity") {
    return "No capacity";
  }
  return "Unassigned";
}

function formatUtcTimestamp(isoString: string): string {
  return new Date(isoString).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hour12: false,
  }) + " UTC";
}

function StatusBadge({ request }: { request: Request }) {
  if (request.assignedAgentId) {
    return (
      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
        Assigned
      </span>
    );
  }

  return (
    <span
      title={request.unassignedReason ?? "Unassigned"}
      className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"
    >
      {formatReason(request.unassignedReason)}
    </span>
  );
}

export default function RequestTable({ requests, agents }: RequestTableProps) {
  const getAgentLabel = (agentId: string | null) => {
    if (!agentId) return "—";
    const agent = agents.find((item) => item.id === agentId);
    return agent ? `${agent.name} (${agent.id})` : agentId;
  };

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center text-sm text-slate-500">
        No requests match the selected filters.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {requests.map((request) => {
          const priorityMeta = PRIORITY_LABELS[request.priority];

          return (
            <article
              key={request.id}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">{request.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{request.id}</p>
                </div>
                <StatusBadge request={request} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-md px-2 py-1 font-medium ${priorityMeta.className}`}
                >
                  {priorityMeta.label}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                  {request.skill}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
                  {request.effortPoints} pts
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                <span>Agent: {getAgentLabel(request.assignedAgentId)}</span>
                <span>{formatUtcTimestamp(request.createdAt)}</span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Request</th>
              <th className="px-5 py-3 font-medium">Priority</th>
              <th className="px-5 py-3 font-medium">Skill</th>
              <th className="px-5 py-3 font-medium">Effort</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 font-medium">Assigned Agent</th>
              <th className="px-5 py-3 font-medium">Status / Reason</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {requests.map((request) => {
              const priorityMeta = PRIORITY_LABELS[request.priority];

              return (
                <tr key={request.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{request.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{request.id}</p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${priorityMeta.className}`}
                    >
                      {priorityMeta.label}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                      {request.skill}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {request.effortPoints} pts
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatUtcTimestamp(request.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {getAgentLabel(request.assignedAgentId)}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge request={request} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
