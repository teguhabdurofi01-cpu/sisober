export type MonthlyFindingStatus = {
  name: string;
  open: number;
  closed: number;
};

type MonthlyFinding = {
  finding_date: string;
  current_status: string;
};

/**
 * Group by inspection month and split each month by current finding status.
 * Closure timestamps intentionally do not affect the month assignment.
 */
export function monthlyFindingStatus(
  findings: MonthlyFinding[],
  year: number,
): MonthlyFindingStatus[] {
  const months = new Map<string, MonthlyFindingStatus>();

  for (let month = 1; month <= 12; month += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}`;
    months.set(key, { name: key, open: 0, closed: 0 });
  }

  for (const finding of findings) {
    const point = months.get(finding.finding_date.slice(0, 7));
    if (!point) continue;
    if (finding.current_status === "CLOSED") point.closed += 1;
    else point.open += 1;
  }

  return [...months.values()];
}
