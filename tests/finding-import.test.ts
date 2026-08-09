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
});
