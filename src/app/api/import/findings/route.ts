import { requireUser } from "@/lib/supabase/server";
import {
  CsvFindingRow,
  fingerprint,
  normalize,
  parseFindingCsv,
} from "@/lib/finding-import";

export const runtime = "nodejs";
type State =
  | "NEW"
  | "EXISTING"
  | "CHANGED"
  | "POSSIBLE_DUPLICATE"
  | "INVALID"
  | "IMPORTED"
  | "UPDATED";
type Checked = CsvFindingRow & {
  state: State;
  message: string;
  matchedId?: string;
  changedFields?: string[];
  action: "IMPORT" | "UPDATE" | "SKIP";
};
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

export async function POST(request: Request) {
  const ctx = await requireUser();
  if (!ctx) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (ctx.profile.role !== "SUPER_ADMIN")
    return Response.json(
      { error: "Hanya super admin yang dapat mengimpor data" },
      { status: 403 },
    );
  const contentType = request.headers.get("content-type") || "";
  let rows: CsvFindingRow[];
  let intent = "validate";
  if (contentType.includes("application/json")) {
    const body = await request.json();
    rows = Array.isArray(body.rows) ? body.rows : [];
    intent = String(body.intent || "validate");
  } else {
    const form = await request.formData(),
      file = form.get("file");
    if (!(file instanceof File))
      return Response.json({ error: "Pilih file CSV" }, { status: 400 });
    if (file.size > 8 * 1024 * 1024)
      return Response.json(
        { error: "Ukuran CSV maksimal 8 MB" },
        { status: 413 },
      );
    if (!/\.csv$/i.test(file.name))
      return Response.json(
        { error: "Impor operasional hanya menerima CSV" },
        { status: 400 },
      );
    try {
      rows = parseFindingCsv(await file.arrayBuffer()).rows;
    } catch (error) {
      return Response.json(
        {
          error:
            error instanceof Error ? error.message : "CSV tidak dapat dibaca",
        },
        { status: 400 },
      );
    }
  }
  if (!rows.length)
    return Response.json({ error: "Tidak ada baris data" }, { status: 400 });
  if (rows.length > 1500)
    return Response.json(
      { error: "Maksimal 1.500 baris per proses" },
      { status: 400 },
    );
  const [
    { data: categories },
    { data: companies },
    { data: sections },
    { data: existing, error: existingError },
  ] = await Promise.all([
    ctx.db
      .from("categories")
      .select("id,name,default_evidence_requirement")
      .eq("active", true),
    ctx.db.from("companies").select("id,code,name").eq("active", true),
    ctx.db.from("sections").select("id,name").eq("active", true),
    ctx.db
      .from("findings")
      .select(
        "id,finding_number,finding_date,unit_number,detailed_description,current_status,target_date,evidence_requirement,created_at,closed_at,source_type,companies(code,name),categories(id,name,default_evidence_requirement),sections(id,name)",
      )
      .range(0, 4999),
  ]);
  if (existingError)
    return Response.json({ error: existingError.message }, { status: 500 });
  const categoryMap = new Map(
      (categories ?? []).map((x) => [normalize(x.name), x]),
    ),
    companyMap = new Map(
      (companies ?? []).map((x) => [x.code.toUpperCase(), x]),
    ),
    sectionMap = new Map(
      (sections ?? []).map((x) => [x.name.toUpperCase(), x]),
    );
  const dbRows = (existing ?? []).map((x: any) => ({
    raw: x,
    csv: {
      sourceRow: 0,
      sisoberId: x.finding_number,
      date: x.finding_date,
      category: x.categories?.name || "",
      unitNumber: x.unit_number || "",
      remarks: x.detailed_description,
      contractorCode: x.companies?.code || "",
      contractorName: x.companies?.name || "",
      section: x.sections?.name || "",
      status: x.current_status,
      targetDate: x.target_date || "",
      evidenceRequirement: x.evidence_requirement,
      createdAt: x.created_at,
      closedAt: x.closed_at || "",
      source: x.source_type,
    } as CsvFindingRow,
  }));
  const byId = new Map(dbRows.map((x) => [x.csv.sisoberId, x])),
    byFingerprint = new Map<string, typeof dbRows>();
  for (const x of dbRows) {
    const key = fingerprint(x.csv),
      list = byFingerprint.get(key) ?? [];
    list.push(x);
    byFingerprint.set(key, list);
  }
  const checked: Checked[] = [];
  for (const input of rows) {
    const row: { [K in keyof CsvFindingRow]: CsvFindingRow[K] } = {
      ...input,
      sourceRow: Number(input.sourceRow),
      sisoberId: String(input.sisoberId || "")
        .trim()
        .toUpperCase(),
      date: String(input.date || "").trim(),
      category: String(input.category || "").trim(),
      unitNumber: String(input.unitNumber || "").trim(),
      remarks: String(input.remarks || "").trim(),
      contractorCode: String(input.contractorCode || "")
        .trim()
        .toUpperCase(),
      contractorName: String(input.contractorName || "").trim(),
      section: String(input.section || "")
        .trim()
        .toUpperCase(),
      status: String(input.status || "")
        .trim()
        .toUpperCase()
        .replaceAll(" ", "_"),
      targetDate: String(input.targetDate || "").trim(),
      evidenceRequirement: String(input.evidenceRequirement || "")
        .trim()
        .toUpperCase(),
      createdAt: String(input.createdAt || ""),
      closedAt: String(input.closedAt || ""),
      source: String(input.source || ""),
      action: input.action,
    };
    const category = categoryMap.get(normalize(row.category)),
      company = companyMap.get(row.contractorCode),
      section = sectionMap.get(row.section);
    const errors = [
      !validDate(row.date) ? "DATE harus YYYY-MM-DD" : "",
      !category ? `CATEGORY '${row.category}' tidak ada di master data` : "",
      !company
        ? `CONTRACTOR_CODE '${row.contractorCode}' tidak ada di master data`
        : "",
      !section ? `SECTION '${row.section}' tidak ada di master data` : "",
      !row.remarks ? "REMARKS kosong" : "",
      !["OPEN", "PENDING_VERIFICATION", "REVISION_REQUIRED", "CLOSED"].includes(
        row.status,
      )
        ? `STATUS '${row.status}' tidak valid`
        : "",
      row.targetDate && !validDate(row.targetDate)
        ? "TARGET_DATE harus YYYY-MM-DD"
        : "",
    ].filter(Boolean);
    if (errors.length) {
      checked.push({
        ...row,
        state: "INVALID",
        message: errors.join("; "),
        action: "SKIP",
      });
      continue;
    }
    const idMatch = row.sisoberId ? byId.get(row.sisoberId) : undefined;
    if (row.sisoberId && !idMatch) {
      checked.push({
        ...row,
        state: "INVALID",
        message: `SISOBER_ID ${row.sisoberId} tidak ditemukan. Kosongkan ID jika ini temuan baru.`,
        action: "SKIP",
      });
      continue;
    }
    if (idMatch) {
      const comparable: [keyof CsvFindingRow, string][] = [
        ["date", "DATE"],
        ["category", "CATEGORY"],
        ["unitNumber", "UNIT_NUMBER"],
        ["remarks", "REMARKS"],
        ["contractorCode", "CONTRACTOR_CODE"],
        ["section", "SECTION"],
        ["status", "STATUS"],
        ["targetDate", "TARGET_DATE"],
        ["evidenceRequirement", "EVIDENCE_REQUIREMENT"],
      ];
      const changed = comparable
        .filter(
          ([key]) =>
            normalize(String(row[key] || "")) !==
            normalize(String(idMatch.csv[key] || "")),
        )
        .map(([, label]) => label);
      if (!changed.length)
        checked.push({
          ...row,
          state: "EXISTING",
          message: `Sama persis dengan ${row.sisoberId}; tidak akan diimpor ulang.`,
          matchedId: row.sisoberId,
          action: "SKIP",
        });
      else
        checked.push({
          ...row,
          state: "CHANGED",
          message: `${row.sisoberId} sudah ada; berbeda pada: ${changed.join(", ")}.`,
          matchedId: row.sisoberId,
          changedFields: changed,
          action: row.action === "UPDATE" ? "UPDATE" : "SKIP",
        });
      continue;
    }
    const exact = byFingerprint.get(fingerprint(row)) ?? [];
    if (exact.length) {
      const ids = exact.map((x) => x.csv.sisoberId).join(", ");
      checked.push({
        ...row,
        state: "EXISTING",
        message: `Konten identik dengan ${ids}: tanggal, kategori, unit, remarks, contractor, dan section sama.`,
        matchedId: exact[0].csv.sisoberId,
        action: "SKIP",
      });
      continue;
    }
    const possible = dbRows.find(
      (x) =>
        x.csv.date === row.date &&
        x.csv.contractorCode === row.contractorCode &&
        normalize(x.csv.unitNumber) === normalize(row.unitNumber) &&
        normalize(x.csv.category) === normalize(row.category),
    );
    if (possible) {
      checked.push({
        ...row,
        state: "POSSIBLE_DUPLICATE",
        message: `Kemungkinan duplikat ${possible.csv.sisoberId}: DATE, CONTRACTOR_CODE, UNIT_NUMBER, dan CATEGORY sama; periksa REMARKS/SECTION.`,
        matchedId: possible.csv.sisoberId,
        action: row.action === "IMPORT" ? "IMPORT" : "SKIP",
      });
      continue;
    }
    checked.push({
      ...row,
      state: "NEW",
      message:
        "Tidak ditemukan ID atau konten yang sama; siap sebagai temuan baru.",
      action: row.action === "SKIP" ? "SKIP" : "IMPORT",
    });
  }
  if (intent !== "commit")
    return Response.json({ rows: checked, summary: summarize(checked) });
  let imported = 0,
    updated = 0;
  const results: Checked[] = [];
  for (const row of checked) {
    if (row.state === "INVALID" || row.action === "SKIP") {
      results.push(row);
      continue;
    }
    const category = categoryMap.get(normalize(row.category))!,
      company = companyMap.get(row.contractorCode)!,
      section = sectionMap.get(row.section)!;
    const values = {
      finding_date: row.date,
      category_id: category.id,
      unit_number: row.unitNumber || null,
      detailed_description: row.remarks,
      company_id: company.id,
      section_id: section.id,
      current_status: row.status,
      target_date: row.targetDate || null,
      evidence_requirement:
        row.evidenceRequirement || category.default_evidence_requirement,
      closed_at:
        row.status === "CLOSED"
          ? row.closedAt || `${row.date}T12:00:00Z`
          : null,
      closed_by: row.status === "CLOSED" ? ctx.user.id : null,
    };
    if (row.action === "UPDATE" && row.matchedId) {
      const { error } = await ctx.db
        .from("findings")
        .update(values)
        .eq("finding_number", row.matchedId);
      if (error)
        results.push({
          ...row,
          state: "INVALID",
          message: error.message,
          action: "SKIP",
        });
      else {
        updated++;
        results.push({
          ...row,
          state: "UPDATED",
          message: `${row.matchedId} diperbarui.`,
          action: "SKIP",
        });
      }
      continue;
    }
    if (
      row.action === "IMPORT" &&
      ["NEW", "POSSIBLE_DUPLICATE"].includes(row.state)
    ) {
      const { data: number, error: numberError } = await ctx.db.rpc(
        "next_finding_number",
        { for_year: Number(row.date.slice(0, 4)) },
      );
      if (numberError) {
        results.push({
          ...row,
          state: "INVALID",
          message: numberError.message,
          action: "SKIP",
        });
        continue;
      }
      const { error } = await ctx.db
        .from("findings")
        .insert({
          ...values,
          finding_number: number,
          created_by: ctx.user.id,
          source_type: "WEB",
        });
      if (error)
        results.push({
          ...row,
          state: "INVALID",
          message: error.message,
          action: "SKIP",
        });
      else {
        imported++;
        results.push({
          ...row,
          sisoberId: number,
          state: "IMPORTED",
          message: `Diimpor sebagai ${number}.`,
          action: "SKIP",
        });
      }
      continue;
    }
    results.push(row);
  }
  return Response.json({
    rows: results,
    summary: { ...summarize(results), imported, updated },
  });
}
function summarize(rows: Checked[]) {
  return rows.reduce<Record<string, number>>(
    (acc, row) => {
      acc[row.state] = (acc[row.state] || 0) + 1;
      return acc;
    },
    { total: rows.length },
  );
}
