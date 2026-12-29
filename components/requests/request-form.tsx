"use client";

import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api/client";
import { VALID_SKILLS } from "@/lib/validation/request";
import type { Priority, Request, Skill } from "@/types";

interface RequestFormProps {
  onCreated: () => Promise<void> | void;
}

const EFFORT_OPTIONS = [1, 2, 3, 4, 5] as const;

export default function RequestForm({ onCreated }: RequestFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>(2);
  const [skill, setSkill] = useState<Skill>("api");
  const [effortPoints, setEffortPoints] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const trimmedLength = title.trim().length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setFeedback(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setValidationError("Title must be between 3 and 120 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const created = await apiRequest<Request>("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          priority,
          skill,
          effortPoints,
        }),
      });

      setTitle("");
      setPriority(2);
      setSkill("api");
      setEffortPoints(2);
      setFeedback({
        type: "success",
        message: `Created request ${created.id} ("${created.title}").`,
      });

      await onCreated();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to create request",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Add Request</h2>
          <p className="mt-1 text-sm text-slate-500">
            Submit a new operational request to the unassigned queue.
          </p>
        </div>
        <span className="text-xs text-slate-400">{trimmedLength}/120</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        noValidate
      >
        <div className="sm:col-span-2">
          <label
            htmlFor="request-title"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Title (3–120 chars)
          </label>
          <input
            id="request-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="e.g. Fix checkout webhook timeout"
            maxLength={120}
            aria-invalid={Boolean(validationError)}
            aria-describedby={
              validationError ? "request-title-error" : undefined
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 aria-[invalid=true]:border-rose-400"
          />
        </div>

        <div>
          <label
            htmlFor="request-priority"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Priority
          </label>
          <select
            id="request-priority"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value) as Priority)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value={1}>1 - High</option>
            <option value={2}>2 - Medium</option>
            <option value={3}>3 - Low</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="request-skill"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Skill
          </label>
          <select
            id="request-skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value as Skill)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {VALID_SKILLS.map((skillOption) => (
              <option key={skillOption} value={skillOption}>
                {skillOption}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="request-effort"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Effort (1–5)
          </label>
          <div className="flex gap-2">
            <select
              id="request-effort"
              value={effortPoints}
              onChange={(e) => setEffortPoints(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {EFFORT_OPTIONS.map((pts) => (
                <option key={pts} value={pts}>
                  {pts} {pts === 1 ? "pt" : "pts"}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={submitting}
              className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      </form>

      {validationError && (
        <p
          id="request-title-error"
          role="alert"
          className="mt-3 text-sm text-rose-600"
        >
          {validationError}
        </p>
      )}

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 text-sm ${
            feedback.type === "success" ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
}
