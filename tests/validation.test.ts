import { describe, it, expect } from "vitest";
import { createRequestSchema } from "@/lib/validation/request";

describe("createRequestSchema", () => {
  it("accepts a valid request payload and trims the title", () => {
    const result = createRequestSchema.safeParse({
      title: "  Fix checkout webhook timeout  ",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Fix checkout webhook timeout");
    }
  });

  it("rejects titles shorter than 3 characters or longer than 120 characters", () => {
    const tooShort = createRequestSchema.safeParse({
      title: "ab",
      priority: 2,
      skill: "ui",
      effortPoints: 2,
    });
    expect(tooShort.success).toBe(false);

    const tooLong = createRequestSchema.safeParse({
      title: "a".repeat(121),
      priority: 2,
      skill: "ui",
      effortPoints: 2,
    });
    expect(tooLong.success).toBe(false);
  });

  it("rejects invalid priorities", () => {
    for (const priority of [0, 4, 1.5, "1"]) {
      const result = createRequestSchema.safeParse({
        title: "Valid title",
        priority,
        skill: "data",
        effortPoints: 2,
      });
      expect(result.success).toBe(false);
    }
  });

  it("rejects invalid skills", () => {
    const result = createRequestSchema.safeParse({
      title: "Valid title",
      priority: 2,
      skill: "devops",
      effortPoints: 2,
    });
    expect(result.success).toBe(false);
  });

  it("rejects effortPoints outside 1..5 or non-integers", () => {
    for (const effortPoints of [0, 6, 2.5, "3"]) {
      const result = createRequestSchema.safeParse({
        title: "Valid title",
        priority: 2,
        skill: "security",
        effortPoints,
      });
      expect(result.success).toBe(false);
    }
  });
});
