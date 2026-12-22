import { requireUser } from "@/lib/supabase/server";
import { CSV_COLUMNS } from "@/lib/finding-import";
import {parseReportYear,yearBounds} from "@/lib/reporting";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const ctx = await requireUser();
  if (!ctx) return new Response("Unauthorized", { status: 401 });
  if (ctx.profile.role !== "SUPER_ADMIN")
    return new Response("Forbidden", { status: 403 });
  const params = new URL(request.url).searchParams;
  const annual = yearBounds(parseReportYear(params.get("year") || undefined));
  const safeSearch = (params.get("q") || "").replace(/[%(),]/g, "").trim();
  const ids = (params.get("ids") || "")
    .split(/[\s,;]+/)
    .map((x) => x.trim().toUpperCase())
    .filter(Boolean);
  const data: any[] = [];
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    let query = ctx.db
      .from("findings")
      .select(
        "finding_number,finding_date,unit_number,detailed_description,current_status,target_date,evidence_requirement,created_at,closed_at,source_type,companies(code,name),categories(name),sections(name)",
      )
      .order("finding_date")
      .range(offset, offset + pageSize - 1)
      .gte("finding_date", params.get("from") || annual.from)
      .lte("finding_date", params.get("to") || annual.to);
    if (params.get("view") === "outstanding")
      query = query.neq("current_status", "CLOSED");
    else if (params.get("status"))
      query = query.eq("current_status", params.get("status")!);
    if (params.get("company")) query = query.eq("company_id", params.get("company")!);
    if (params.get("category")) query = query.eq("category_id", params.get("category")!);
    if (params.get("section")) query = query.eq("section_id", params.get("section")!);
    if (safeSearch)
      query = query.or(`finding_number.ilike.%${safeSearch}%,unit_number.ilike.%${safeSearch}%,detailed_description.ilike.%${safeSearch}%`);
    if (ids.length) query = query.in("finding_number", ids);
    const result = await query;
    if (result.error)
      return Response.json({ error: result.error.message }, { status: 500 });
    data.push(...(result.data ?? []));
    if ((result.data?.length ?? 0) < pageSize) break;
  }
  const lines = [
    CSV_COLUMNS.join(","),
    ...data.map((x: any) =>
      [
        x.finding_number,
        x.finding_date,
        x.categories?.name,
        x.unit_number || "",
        x.detailed_description,
        x.companies?.code,
        x.companies?.name,
        x.sections?.name,
        x.current_status,
        x.target_date || "",
        x.evidence_requirement,
        x.created_at,
        x.closed_at || "",
        x.source_type,
      ]
        .map(escapeCsv)
        .join(","),
    ),
  ];
  const name = `SISOBER-Findings-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-SISOBER-Row-Count": String(data.length),
    },
  });
}
function escapeCsv(value: unknown) {
  const raw = String(value ?? "");
  const text = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
