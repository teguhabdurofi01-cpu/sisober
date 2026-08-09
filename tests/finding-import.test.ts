import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseFindingWorkbook } from "@/lib/finding-import";

describe("batch finding workbook", () => {
  it("reads the SISOBER SUMMARY layout and reports in-file duplicates", () => {
    const workbook = XLSX.utils.book_new();
    const header = [
      null,
      "NO",
      "NO.",
      "DATE",
      "MONTH",
      "YEARS",
      "FINDING NEGATIF CATEGORY",
      "DETAILED DESCRIPTION",
      "COMPANY NAME",
      "SECTION HAULING",
      "KETERANGAN",
    ];
    const row = [
      null,
      1,
      1,
      9,
      "AGUSTUS",
      2026,
      "APAR",
      "DT STM HLG 893 APAR tidak tersedia",
      "stm",
      "saprolite",
      "Open",
    ];
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([header, row, row]),
      "SUMMARY",
    );
    const bytes = XLSX.write(workbook, {
      type: "array",
      bookType: "xlsx",
    }) as ArrayBuffer;
    const parsed = parseFindingWorkbook(bytes);
    expect(parsed.rows[0]).toMatchObject({
      date: "2026-08-09",
      company: "STM",
      section: "SAPROLITE",
      status: "OPEN",
    });
    expect(parsed.possibleDuplicates).toEqual([3]);
  });
});
