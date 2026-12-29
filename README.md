# QuickOps — Ops Queue

A Next.js + TypeScript + SQLite application for triaging operational requests and running deterministic, capacity-aware agent assignments.

## Setup & Run Commands

```bash
# Install dependencies
pnpm install

# Run the development server (auto-seeds SQLite from data/seed.json on first run)
pnpm dev

# Run automated tests
pnpm test

# Run linter
pnpm lint

# Build for production
pnpm build
```

Open [http://localhost:3000](http://localhost:3000) to view the Ops Queue dashboard.

## API Routes

- `GET /api/queue` — Returns all agents and requests (auto-seeding from `data/seed.json` on first run).
- `GET /api/requests` — Returns all requests as JSON.
- `POST /api/requests` — Validates (`title` 3–120 chars, `priority` 1–3, `skill` `api|ui|data|security`, `effortPoints` 1–5), generates a unique `id` and UTC `createdAt` on the server, and persists the new unassigned request (`201 Created` or `400 Bad Request` on invalid/malformed input).
- `POST /api/assign` — Runs deterministic assignment inside a SQLite transaction and returns `{ assignedCount, unassignedIds, unassignedReasons }`.
- `POST /api/seed` — Idempotently seeds the database from `data/seed.json` if empty.

## Design Notes

- **Data Model**: Two SQLite tables (`agents` and `requests`) defined in `lib/db/schema.ts` with `CHECK` constraints and a foreign key from `requests.assigned_agent_id` to `agents.id`. Agent `skills` are stored as a JSON array string and parsed in `lib/repositories/agent.repository.ts`.
- **Algorithm**: `runAssignment` in `lib/assignment/engine.ts` first subtracts already-assigned request effort from each agent's capacity. It then sorts only unassigned requests by `priority` ascending, `createdAt` ascending, and `id` ascending. For each request, it filters agents with the required skill (`no_matching_skill` if none) and sufficient remaining capacity (`no_capacity` if none), then picks the agent with the most remaining capacity after assignment, breaking ties by lowest agent `id`. Existing assignments are never modified, making repeated runs idempotent.
- **Assumptions**:
  - Agent capacities represent total active workload points across all assigned requests (no request completion/archival flow is needed for this assessment).
  - Unassigned reasons (`no_matching_skill` / `no_capacity`) are re-evaluated on subsequent assignment runs for any still-unassigned requests (e.g., if new requests or future capacity changes occur).
- **One Improvement With More Time**: Add request status transitions (e.g. `completed`) so finished requests free up agent capacity, along with an integration test suite against a temporary SQLite file to verify HTTP route handlers end-to-end.
