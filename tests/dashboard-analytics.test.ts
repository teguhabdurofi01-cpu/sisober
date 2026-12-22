import { describe, expect, it } from "vitest";
import { monthlyFindingStatus } from "@/lib/dashboard-analytics";

describe("monthlyFindingStatus", () => {
  it("groups by finding month and current status", () => {
    const result = monthlyFindingStatus(
      [
        { finding_date: "2026-01-03", current_status: "CLOSED" },
        { finding_date: "2026-01-15", current_status: "OPEN" },
        { finding_date: "2026-02-08", current_status: "REVISION_REQUIRED" },
      ],
      2026,
    );

    expect(result[0]).toEqual({ name: "2026-01", open: 1, closed: 1 });
    expect(result[1]).toEqual({ name: "2026-02", open: 1, closed: 0 });
  });

  it("ignores findings outside the requested year", () => {
    const result = monthlyFindingStatus(
      [{ finding_date: "2025-12-31", current_status: "CLOSED" }],
      2026,
    );

    expect(result.every((month) => month.open === 0 && month.closed === 0)).toBe(true);
  });
});
