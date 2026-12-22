export const SITE_TIME_ZONE = "Asia/Makassar";

export function siteYear(date = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en", {
      year: "numeric",
      timeZone: SITE_TIME_ZONE,
    }).format(date),
  );
}

export function parseReportYear(value?: string) {
  const fallback = siteYear();
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 2000 && parsed <= 9999
    ? parsed
    : fallback;
}

export function yearBounds(year: number) {
  return {
    from: `${year}-01-01`,
    to: `${year}-12-31`,
  };
}

export function reportYears(selected: number, count = 6) {
  const current = siteYear();
  const years = Array.from({ length: count }, (_, index) => current - index);
  if (!years.includes(selected)) years.push(selected);
  return years.sort((a, b) => b - a);
}

export const statusLabels: Record<string, string> = {
  OPEN: "Terbuka",
  PENDING_VERIFICATION: "Menunggu verifikasi",
  REVISION_REQUIRED: "Perlu revisi",
  CLOSED: "Selesai",
};
