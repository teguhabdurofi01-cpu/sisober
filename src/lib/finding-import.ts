import * as XLSX from "xlsx";

const months: Record<string, number> = {
  JANUARI: 1,
  FEBRUARI: 2,
  MARET: 3,
  APRIL: 4,
  MEI: 5,
  JUNE: 6,
  JUNI: 6,
  JULI: 7,
  AGUSTUS: 8,
  SEPTEMBER: 9,
  OKTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
  DESEMBER: 12,
};

export type ImportFindingRow = {
  sourceRow: number;
  originalNumber: string;
  date: string | null;
  category: string;
  description: string;
  company: string;
  section: string;
  status: "OPEN" | "CLOSED" | null;
  original: unknown[];
};

export function parseFindingWorkbook(bytes: ArrayBuffer) {
  const workbook = XLSX.read(bytes, { type: "array", cellDates: true });
  const sheetName = workbook.SheetNames.includes("SUMMARY")
    ? "SUMMARY"
    : workbook.SheetNames[0];
  if (!sheetName) throw new Error("Workbook tidak memiliki worksheet");
  const raw = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[sheetName], {
    header: 1,
    defval: null,
    raw: true,
  });
  const rows: ImportFindingRow[] = [];
  const possibleDuplicates: number[] = [];
  const fingerprints = new Map<string, number>();

  for (let index = 1; index < raw.length; index++) {
    const row = raw[index];
    if (!row?.slice(1, 11).some((value) => value != null && value !== ""))
      continue;
    const day = Number(row[3]);
    const month =
      months[
        String(row[4] ?? "")
          .trim()
          .toUpperCase()
      ];
    const year = Number(row[5]);
    let date: string | null = null;
    if (day && month && year) {
      const parsed = new Date(Date.UTC(year, month - 1, day));
      if (parsed.getUTCDate() === day && parsed.getUTCMonth() === month - 1)
        date = parsed.toISOString().slice(0, 10);
    }
    const rawStatus = String(row[10] ?? "")
      .trim()
      .toUpperCase();
    const status =
      rawStatus === "OPEN"
        ? "OPEN"
        : rawStatus === "CLOSE" || rawStatus === "CLOSED"
          ? "CLOSED"
          : null;
    const parsedRow: ImportFindingRow = {
      sourceRow: index + 1,
      originalNumber: String(row[2] ?? row[1] ?? ""),
      date,
      category: String(row[6] ?? "").trim(),
      description: String(row[7] ?? "").trim(),
      company: String(row[8] ?? "")
        .trim()
        .toUpperCase(),
      section: String(row[9] ?? "")
        .trim()
        .toUpperCase(),
      status,
      original: row,
    };
    const fingerprint = [
      date,
      parsedRow.category.toLowerCase(),
      parsedRow.description.toLowerCase(),
      parsedRow.company,
      parsedRow.section,
    ].join("|");
    if (fingerprints.has(fingerprint))
      possibleDuplicates.push(parsedRow.sourceRow);
    else fingerprints.set(fingerprint, parsedRow.sourceRow);
    rows.push(parsedRow);
  }
  return { rows, sheetName, possibleDuplicates };
}
