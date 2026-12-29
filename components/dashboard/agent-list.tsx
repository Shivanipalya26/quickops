import type { Agent, Request } from "@/types";

interface AgentListProps {
  agents: Agent[];
  requests: Request[];
}

export default function AgentList({ agents, requests }: AgentListProps) {
  const getAgentWorkload = (agentId: string) =>
    requests
      .filter((request) => request.assignedAgentId === agentId)
      .reduce((total, request) => total + request.effortPoints, 0);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Agents</h2>

      <div className="grid gap-4 md:grid-cols-3">
        {agents.map((agent) => {
          const workload = getAgentWorkload(agent.id);
          const remaining = Math.max(agent.capacity - workload, 0);
          const percentage = (workload / agent.capacity) * 100;
          const barWidth = Math.min(percentage, 100);

          return (
            <article
              key={agent.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">{agent.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{agent.id}</p>
                </div>
                <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                  {remaining} pts free
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {agent.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Capacity used</span>
                  <span className="font-medium text-slate-700">
                    {workload} / {agent.capacity}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {Math.round(percentage)}% utilized
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
