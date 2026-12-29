export const schema = `
  CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    skills TEXT NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 120),
    priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
    skill TEXT NOT NULL CHECK (skill IN ('api', 'ui', 'data', 'security')),
    effort_points INTEGER NOT NULL CHECK (effort_points BETWEEN 1 AND 5),
    created_at TEXT NOT NULL,
    assigned_agent_id TEXT,
    unassigned_reason TEXT CHECK (
      unassigned_reason IS NULL OR
      unassigned_reason IN ('no_matching_skill', 'no_capacity')
    ),
    FOREIGN KEY (assigned_agent_id) REFERENCES agents(id)
  );
`;