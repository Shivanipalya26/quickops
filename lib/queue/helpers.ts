import { compareIds, compareTimestamps } from "@/lib/assignment/engine";
import type { Request } from "@/types";

export interface QueueFilterOptions {
  searchTerm: string;
  priorityFilter: string;
  skillFilter: string;
  statusFilter: string;
  sortBy: string;
}

export function filterAndSortRequests(
  requests: Request[],
  options: QueueFilterOptions
): Request[] {
  const search = options.searchTerm.toLowerCase().trim();

  const filtered = requests.filter((request) => {
    const matchesPriority =
      options.priorityFilter === "all" ||
      request.priority.toString() === options.priorityFilter;

    const matchesSkill =
      options.skillFilter === "all" || request.skill === options.skillFilter;

    const matchesStatus =
      options.statusFilter === "all" ||
      (options.statusFilter === "assigned"
        ? request.assignedAgentId !== null
        : request.assignedAgentId === null);

    const matchesSearch =
      search.length === 0 ||
      request.title.toLowerCase().includes(search) ||
      request.id.toLowerCase().includes(search);

    return matchesPriority && matchesSkill && matchesStatus && matchesSearch;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case "priority":
        return (
          a.priority - b.priority ||
          compareTimestamps(a.createdAt, b.createdAt) ||
          compareIds(a.id, b.id)
        );
      case "oldest":
        return (
          compareTimestamps(a.createdAt, b.createdAt) ||
          compareIds(a.id, b.id)
        );
      case "newest":
        return (
          compareTimestamps(b.createdAt, a.createdAt) ||
          compareIds(a.id, b.id)
        );
      default:
        return 0;
    }
  });
}
