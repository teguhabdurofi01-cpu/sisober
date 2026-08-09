import { requireUser } from "@/lib/supabase/server";
import { CSV_COLUMNS } from "@/lib/finding-import";
export async function GET() {
  const ctx = await requireUser();
  if (!ctx || ctx.profile.role !== "SUPER_ADMIN")
    return new Response("Forbidden", { status: 403 });
  const sample = [
    "",
    "2026-08-09",
    "APAR",
    "DT STM HLG 893",
    "APAR tidak tersedia",
    "STM",
    "PT STM",
    "SAPROLITE",
    "OPEN",
    "2026-08-16",
    "REQUIRED",
    "",
    "",
    "WEB",
  ];
  const csv =
    "\uFEFF" +
    [CSV_COLUMNS.join(","), sample.map(escapeCsv).join(",")].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="SISOBER-Import-Template.csv"',
      "Cache-Control": "no-store",
    },
  });
}
function escapeCsv(value: unknown) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
