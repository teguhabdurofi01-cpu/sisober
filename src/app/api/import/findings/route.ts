import { requireUser } from "@/lib/supabase/server";
import { parseFindingWorkbook } from "@/lib/finding-import";
import { parseFindingDescription } from "@/lib/finding-parser";

export const runtime = "nodejs";
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_ROWS = 1500;

type RowResult = {
  row: number;
  status: "READY" | "IMPORTED" | "SKIPPED" | "ERROR";
  message: string;
};

export async function POST(request: Request) {
  const ctx = await requireUser();
  if (!ctx) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (ctx.profile.role !== "SUPER_ADMIN")
    return Response.json(
      { error: "Hanya super admin yang dapat mengimpor data" },
      { status: 403 },
    );
  const form = await request.formData();
  const file = form.get("file");
  const intent = String(form.get("intent") || "validate");
  if (!(file instanceof File))
    return Response.json(
      { error: "Pilih file Excel atau CSV" },
      { status: 400 },
    );
  if (file.size > MAX_FILE_SIZE)
    return Response.json(
      { error: "Ukuran file maksimal 8 MB" },
      { status: 413 },
    );
  if (!/\.(xlsx|xls|csv)$/i.test(file.name))
    return Response.json(
      { error: "Format yang didukung: .xlsx, .xls, atau .csv" },
      { status: 400 },
    );

  let parsed;
  try {
    parsed = parseFindingWorkbook(await file.arrayBuffer());
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Workbook tidak dapat dibaca",
      },
      { status: 400 },
    );
  }
  if (!parsed.rows.length)
    return Response.json(
      { error: "Tidak ada baris data yang ditemukan" },
      { status: 400 },
    );
  if (parsed.rows.length > MAX_ROWS)
    return Response.json(
      { error: `Maksimal ${MAX_ROWS} baris per impor` },
      { status: 400 },
    );

  const [
    { data: categories },
    { data: companies },
    { data: sections },
    { data: existingRows },
  ] = await Promise.all([
    ctx.db
      .from("categories")
      .select("id,name,default_evidence_requirement")
      .eq("active", true),
    ctx.db.from("companies").select("id,code").eq("active", true),
    ctx.db.from("sections").select("id,name").eq("active", true),
    ctx.db
      .from("findings")
      .select("legacy_source_row")
      .eq("legacy_source_workbook", file.name),
  ]);
  const categoryMap = new Map(
    (categories ?? []).map((item) => [item.name.trim().toLowerCase(), item]),
  );
  const companyMap = new Map(
    (companies ?? []).map((item) => [item.code.trim().toUpperCase(), item]),
  );
  const sectionMap = new Map(
    (sections ?? []).map((item) => [item.name.trim().toUpperCase(), item]),
  );
  const duplicateRows = new Set(parsed.possibleDuplicates);
  const alreadyImported = new Set(
    (existingRows ?? []).map((item) => item.legacy_source_row),
  );
  const results: RowResult[] = [];
  let imported = 0;

  for (const row of parsed.rows) {
    const category = categoryMap.get(row.category.toLowerCase());
    const company = companyMap.get(row.company);
    const section = sectionMap.get(row.section);
    const problems = [
      !row.date ? "tanggal tidak valid" : "",
      !row.status ? "status harus Open/Close" : "",
      !row.description ? "deskripsi kosong" : "",
      !category ? `kategori '${row.category}' tidak dikenal` : "",
      !company ? `perusahaan '${row.company}' tidak dikenal` : "",
      !section ? `section '${row.section}' tidak dikenal` : "",
      duplicateRows.has(row.sourceRow) ? "duplikat di dalam workbook" : "",
    ].filter(Boolean);
    if (problems.length) {
      results.push({
        row: row.sourceRow,
        status: "ERROR",
        message: problems.join("; "),
      });
      continue;
    }
    if (alreadyImported.has(row.sourceRow)) {
      results.push({
        row: row.sourceRow,
        status: "SKIPPED",
        message: "baris ini sudah pernah diimpor dari file yang sama",
      });
      continue;
    }
    if (intent !== "import") {
      results.push({
        row: row.sourceRow,
        status: "READY",
        message: "siap diimpor",
      });
      continue;
    }
    const { data: findingNumber, error: numberError } = await ctx.db.rpc(
      "next_finding_number",
      { for_year: Number(row.date!.slice(0, 4)) },
    );
    if (numberError) {
      results.push({
        row: row.sourceRow,
        status: "ERROR",
        message: numberError.message,
      });
      continue;
    }
    const detail = parseFindingDescription(row.description, row.company);
    const { error } = await ctx.db.from("findings").insert({
      finding_number: findingNumber,
      finding_date: row.date,
      category_id: category!.id,
      detailed_description: detail.remark || row.description,
      unit_number: detail.unitNumber,
      company_id: company!.id,
      section_id: section!.id,
      current_status: row.status,
      evidence_requirement: category!.default_evidence_requirement,
      created_by: ctx.user.id,
      source_type: "LEGACY_EXCEL",
      legacy_source_workbook: file.name,
      legacy_source_row: row.sourceRow,
      legacy_original_number: row.originalNumber,
      legacy_original_values: row.original,
      closed_at: row.status === "CLOSED" ? `${row.date}T12:00:00Z` : null,
      closed_by: row.status === "CLOSED" ? ctx.user.id : null,
    });
    if (error)
      results.push({
        row: row.sourceRow,
        status: "ERROR",
        message: error.message,
      });
    else {
      imported++;
      results.push({
        row: row.sourceRow,
        status: "IMPORTED",
        message: findingNumber,
      });
    }
  }

  return Response.json({
    fileName: file.name,
    sheetName: parsed.sheetName,
    total: parsed.rows.length,
    ready: results.filter((item) => item.status === "READY").length,
    imported,
    skipped: results.filter((item) => item.status === "SKIPPED").length,
    errors: results.filter((item) => item.status === "ERROR").length,
    results,
  });
}
