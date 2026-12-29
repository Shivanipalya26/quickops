interface QueueFiltersProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (value: string) => void;
  skillFilter: string;
  onSkillFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  availableSkills: string[];
}

export default function QueueFilters({
  searchTerm,
  onSearchTermChange,
  priorityFilter,
  onPriorityFilterChange,
  skillFilter,
  onSkillFilterChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  availableSkills,
}: QueueFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        type="search"
        value={searchTerm}
        onChange={(e) => onSearchTermChange(e.target.value)}
        placeholder="Search requests..."
        aria-label="Search requests"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 sm:w-52"
      />

      <select
        value={priorityFilter}
        onChange={(e) => onPriorityFilterChange(e.target.value)}
        aria-label="Filter by priority"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
      >
        <option value="all">All priorities</option>
        <option value="1">P1 (High)</option>
        <option value="2">P2 (Medium)</option>
        <option value="3">P3 (Low)</option>
      </select>

      <select
        value={skillFilter}
        onChange={(e) => onSkillFilterChange(e.target.value)}
        aria-label="Filter by skill"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
      >
        <option value="all">All skills</option>
        {availableSkills.map((skill) => (
          <option key={skill} value={skill}>
            {skill}
          </option>
        ))}
      </select>

      <select
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value)}
        aria-label="Filter by assignment status"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
      >
        <option value="all">All assignments</option>
        <option value="assigned">Assigned</option>
        <option value="unassigned">Unassigned</option>
      </select>

      <select
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        aria-label="Sort requests"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
      >
        <option value="priority">Priority: High to Low</option>
        <option value="oldest">Oldest first</option>
        <option value="newest">Newest first</option>
      </select>
    </div>
  );
}
