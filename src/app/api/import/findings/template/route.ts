import ExcelJS from "exceljs";
import { requireUser } from "@/lib/supabase/server";

export async function GET() {
  const ctx = await requireUser();
  if (!ctx || ctx.profile.role !== "SUPER_ADMIN")
    return new Response("Forbidden", { status: 403 });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("SUMMARY", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  sheet.addRow([
    "",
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
  ]);
  sheet.addRow([
    "",
    1,
    1,
    9,
    "AUGUST",
    2026,
    "APAR",
    "DT STM HLG 893 APAR tidak tersedia",
    "STM",
    "SAPROLITE",
    "Open",
  ]);
  sheet.columns = [
    { width: 3 },
    { width: 8 },
    { width: 8 },
    { width: 10 },
    { width: 14 },
    { width: 10 },
    { width: 34 },
    { width: 58 },
    { width: 18 },
    { width: 22 },
    { width: 16 },
  ];
  sheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF176447" },
    };
  });
  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(buffer as ArrayBuffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="SISOBER-Batch-Import-Template.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
