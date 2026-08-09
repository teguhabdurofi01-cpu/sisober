import { describe, expect, it } from "vitest";
import { fingerprint, parseFindingCsv } from "@/lib/finding-import";
describe("CSV round trip", () => {
  it("parses the operational schema and produces stable content fingerprints", () => {
    const csv =
      "SISOBER_ID,DATE,CATEGORY,UNIT_NUMBER,REMARKS,CONTRACTOR_CODE,CONTRACTOR_NAME,SECTION,STATUS,TARGET_DATE,EVIDENCE_REQUIREMENT,CREATED_AT,CLOSED_AT,SOURCE\r\nSIS-2026-0001,2026-08-09,APAR,DT STM HLG 893,APAR tidak tersedia,STM,PT STM,SAPROLITE,OPEN,2026-08-16,REQUIRED,,,WEB";
    const bytes = new TextEncoder().encode(csv).buffer;
    const row = parseFindingCsv(bytes).rows[0];
    expect(row).toMatchObject({
      sisoberId: "SIS-2026-0001",
      contractorCode: "STM",
      status: "OPEN",
    });
    expect(fingerprint(row)).toContain("dt stm hlg 893");
  });
  it("accepts the original SISOBER summary CSV and normalizes it", () => {
    const csv =
      ",NO,NO.,DATE,MONTH,YEARS,FINDING NEGATIF CATEGORY,DETAILED DESCRIPTION,COMPANY NAME,SECTION HAULING,KETERANGAN\r\n,1,1,28,DECEMBER,2025,APAR,DT STM HLG 893 APAR tidak tersedia,STM,SAPROLITE,Close";
    const row = parseFindingCsv(new TextEncoder().encode(csv).buffer).rows[0];
    expect(row).toMatchObject({
      date: "2025-12-28",
      contractorCode: "STM",
      section: "SAPROLITE",
      status: "CLOSED",
      unitNumber: "DT STM HLG 893",
      remarks: "APAR tidak tersedia",
    });
  });
});
