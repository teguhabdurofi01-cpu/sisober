"use client";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  LoaderCircle,
  Upload,
} from "lucide-react";
type Row = {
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
  state: string;
  message: string;
  matchedId?: string;
  action: "IMPORT" | "UPDATE" | "SKIP";
};
type Payload = { rows: Row[]; summary: Record<string, number>; error?: string };
const editable = [
  { key: "sisoberId", label: "SISOBER ID" },
  { key: "date", label: "DATE" },
  { key: "category", label: "CATEGORY" },
  { key: "unitNumber", label: "UNIT" },
  { key: "remarks", label: "REMARKS" },
  { key: "contractorCode", label: "CONTRACTOR" },
  { key: "section", label: "SECTION" },
  { key: "status", label: "STATUS" },
] as const;
export function BatchImporter() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null),
    [rows, setRows] = useState<Row[]>([]),
    [summary, setSummary] = useState<Record<string, number>>({}),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function upload() {
    if (!file) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch("/api/import/findings", {
        method: "POST",
        body,
      });
      const payload = (await response.json()) as Payload;
      if (!response.ok) throw new Error(payload.error);
      setRows(payload.rows);
      setSummary(payload.summary);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Validasi gagal");
    } finally {
      setBusy(false);
    }
  }
  async function send(intent: "validate" | "commit") {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/import/findings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent, rows }),
      });
      const payload = (await response.json()) as Payload;
      if (!response.ok) throw new Error(payload.error);
      setRows(payload.rows);
      setSummary(payload.summary);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Proses gagal");
    } finally {
      setBusy(false);
    }
  }
  const update = (index: number, key: keyof Row, value: string) =>
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
  const actionable = rows.filter(
    (r) => r.action !== "SKIP" && r.state !== "INVALID",
  ).length;
  return (
    <div className="space-y-5">
      <section className="panel p-5">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-black">
              <FileText className="text-[var(--accent)]" />
              Impor CSV
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Unggah export SISOBER atau template CSV. Semua koreksi dapat
              dilakukan di tabel staging.
            </p>
          </div>
          <a className="btn btn-secondary" href="/api/import/findings/template">
            Unduh template CSV
          </a>
        </div>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setRows([]);
          }}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="mt-5 flex min-h-28 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--line)] bg-white p-5"
        >
          <Upload className="text-[var(--accent)]" />
          <b className="mt-2">{file?.name || "Pilih file CSV"}</b>
        </button>
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn" disabled={!file || busy} onClick={upload}>
            {busy ? (
              <LoaderCircle className="mr-2 inline animate-spin" size={15} />
            ) : null}
            Baca & cocokkan
          </button>
          {rows.length > 0 && (
            <>
              <button
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => send("validate")}
              >
                Validasi ulang koreksi
              </button>
              <button
                className="btn bg-[#b65a12]"
                disabled={busy || actionable === 0 || Boolean(summary.INVALID)}
                onClick={() => send("commit")}
              >
                Terapkan {actionable} baris
              </button>
            </>
          )}
        </div>
      </section>
      {rows.length > 0 && (
        <section className="panel overflow-hidden">
          <div className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4">
            {Object.entries(summary).map(([key, value]) => (
              <span
                key={key}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold"
              >
                {key}: {value}
              </span>
            ))}
          </div>
          {summary.INVALID ? (
            <p className="m-4 rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-900">
              Perbaiki baris INVALID lalu klik Validasi ulang koreksi.
            </p>
          ) : null}
          <div className="max-h-[38rem] overflow-auto">
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Klasifikasi & alasan</th>
                  {editable.map((x) => (
                    <th key={x.key}>{x.label}</th>
                  ))}
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={`${row.sourceRow}-${index}`}>
                    <td className="font-black">{row.sourceRow}</td>
                    <td className="min-w-72">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-black ${row.state === "INVALID" ? "bg-red-50 text-red-700" : row.state === "NEW" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
                      >
                        {row.state === "INVALID" ? (
                          <AlertTriangle size={13} />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}{" "}
                        {row.state}
                      </span>
                      <p className="mt-2 text-xs leading-5">{row.message}</p>
                    </td>
                    {editable.map((field) => (
                      <td key={field.key}>
                        <input
                          className="field min-w-36"
                          value={String(row[field.key] || "")}
                          onChange={(e) =>
                            update(index, field.key, e.target.value)
                          }
                        />
                      </td>
                    ))}
                    <td>
                      <select
                        className="field min-w-28"
                        value={row.action}
                        onChange={(e) =>
                          update(index, "action", e.target.value)
                        }
                      >
                        <option value="SKIP">Lewati</option>
                        {row.state === "CHANGED" && (
                          <option value="UPDATE">Perbarui</option>
                        )}
                        {["NEW", "POSSIBLE_DUPLICATE"].includes(row.state) && (
                          <option value="IMPORT">Impor</option>
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
