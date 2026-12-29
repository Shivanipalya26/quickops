import { z } from "zod";

export const VALID_SKILLS = ["api", "ui", "data", "security"] as const;
export const VALID_PRIORITIES = [1, 2, 3] as const;

export const createRequestSchema = z.object({
  title: z
    .string({ error: "Title must be a string" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  priority: z
    .number({ error: "Priority must be a number" })
    .int("Priority must be an integer")
    .refine(
      (value): value is 1 | 2 | 3 => value === 1 || value === 2 || value === 3,
      "Priority must be 1, 2, or 3"
    ),
  skill: z.enum(VALID_SKILLS, {
    error: "Skill must be one of: api, ui, data, security",
  }),
  effortPoints: z
    .number({ error: "Effort points must be a number" })
    .int("Effort points must be an integer")
    .min(1, "Effort points must be between 1 and 5")
    .max(5, "Effort points must be between 1 and 5"),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
