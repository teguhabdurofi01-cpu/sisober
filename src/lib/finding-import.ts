import * as XLSX from "xlsx";
import { parseFindingDescription } from "@/lib/finding-parser";

export const CSV_COLUMNS = [
  "SISOBER_ID",
  "DATE",
  "CATEGORY",
  "UNIT_NUMBER",
  "REMARKS",
  "CONTRACTOR_CODE",
  "CONTRACTOR_NAME",
  "SECTION",
  "STATUS",
  "TARGET_DATE",
  "EVIDENCE_REQUIREMENT",
  "CREATED_AT",
  "CLOSED_AT",
  "SOURCE",
] as const;
export type CsvFindingRow = {
  sourceRow: number;
  sisoberId: string;
  date: string;
  category: string;
  unitNumber: string;
  remarks: string;
  contractorCode: string;
  contractorName: string;
  section: string;
  status: string;
  targetDate: string;
  evidenceRequirement: string;
  createdAt: string;
  closedAt: string;
  source: string;
  action?: "IMPORT" | "UPDATE" | "SKIP";
};
const value = (row: Record<string, unknown>, key: string) =>
  String(row[key] ?? "").trim();
const months: Record<string, number> = {
  JANUARI: 1,
  FEBRUARI: 2,
  MARET: 3,
  APRIL: 4,
  MEI: 5,
  MAY: 5,
  JUNE: 6,
  JUNI: 6,
  JULY: 7,
  JULI: 7,
  AUGUST: 8,
  AGUSTUS: 8,
  SEPTEMBER: 9,
  OCTOBER: 10,
  OKTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
  DESEMBER: 12,
};
export function parseFindingCsv(bytes: ArrayBuffer) {
  const workbook = XLSX.read(bytes, { type: "array", raw: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error("CSV tidak memiliki data");
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });
  const headers = (
    XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      range: 0,
      blankrows: false,
    })[0] ?? []
  ).map((x) => String(x).trim().toUpperCase());
  if (
    headers.includes("FINDING NEGATIF CATEGORY") &&
    headers.includes("DETAILED DESCRIPTION")
  ) {
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
      raw: false,
    });
    const index = (name: string) => headers.indexOf(name);
    const rows: CsvFindingRow[] = rawRows
      .slice(1)
      .map((values, rowIndex) => {
        const company = String(values[index("COMPANY NAME")] ?? "")
          .trim()
          .toUpperCase();
        const description = String(
          values[index("DETAILED DESCRIPTION")] ?? "",
        ).trim();
        const parsed = parseFindingDescription(description, company);
        const day = Number(values[index("DATE")]),
          month =
            months[
              String(values[index("MONTH")] ?? "")
                .trim()
                .toUpperCase()
            ],
          year = Number(values[index("YEARS")]);
        const date =
          day && month && year
            ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
            : "";
        const rawStatus = String(values[index("KETERANGAN")] ?? "")
          .trim()
          .toUpperCase();
        return {
          sourceRow: rowIndex + 2,
          sisoberId: "",
          date,
          category: String(
            values[index("FINDING NEGATIF CATEGORY")] ?? "",
          ).trim(),
          unitNumber: parsed.unitNumber ?? "",
          remarks: parsed.remark || description,
          contractorCode: company,
          contractorName: "",
          section: String(values[index("SECTION HAULING")] ?? "")
            .trim()
            .toUpperCase(),
          status: rawStatus === "CLOSE" ? "CLOSED" : rawStatus,
          targetDate: "",
          evidenceRequirement: "",
          createdAt: "",
          closedAt: "",
          source: "LEGACY_CSV",
        };
      })
      .filter((row) => row.date || row.remarks || row.contractorCode);
    return { rows };
  }
  const missing = [
    "DATE",
    "CATEGORY",
    "REMARKS",
    "CONTRACTOR_CODE",
    "SECTION",
    "STATUS",
  ].filter((x) => !headers.includes(x));
  if (missing.length)
    throw new Error(`Kolom wajib tidak ditemukan: ${missing.join(", ")}`);
  const rows: CsvFindingRow[] = raw
    .map((row, index) => ({
      sourceRow: index + 2,
      sisoberId: value(row, "SISOBER_ID").toUpperCase(),
      date: value(row, "DATE"),
      category: value(row, "CATEGORY"),
      unitNumber: value(row, "UNIT_NUMBER"),
      remarks: value(row, "REMARKS"),
      contractorCode: value(row, "CONTRACTOR_CODE").toUpperCase(),
      contractorName: value(row, "CONTRACTOR_NAME"),
      section: value(row, "SECTION").toUpperCase(),
      status: value(row, "STATUS").toUpperCase().replaceAll(" ", "_"),
      targetDate: value(row, "TARGET_DATE"),
      evidenceRequirement: value(row, "EVIDENCE_REQUIREMENT").toUpperCase(),
      createdAt: value(row, "CREATED_AT"),
      closedAt: value(row, "CLOSED_AT"),
      source: value(row, "SOURCE"),
    }))
    .filter((row) => row.sisoberId || row.date || row.remarks);
  return { rows };
}
export const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");
export const fingerprint = (
  row: Pick<
    CsvFindingRow,
    | "date"
    | "category"
    | "unitNumber"
    | "remarks"
    | "contractorCode"
    | "section"
  >,
) =>
  [
    row.date,
    normalize(row.category),
    normalize(row.unitNumber),
    normalize(row.remarks),
    row.contractorCode.toUpperCase(),
    row.section.toUpperCase(),
  ].join("|");
