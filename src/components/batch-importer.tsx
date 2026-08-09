"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  LoaderCircle,
  Upload,
} from "lucide-react";

type Result = {
  row: number;
  status: "READY" | "IMPORTED" | "SKIPPED" | "ERROR";
  message: string;
};
type Report = {
  fileName: string;
  sheetName: string;
  total: number;
  ready: number;
  imported: number;
  skipped: number;
  errors: number;
  results: Result[];
};

export function BatchImporter() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState<"validate" | "import" | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  function send(intent: "validate" | "import") {
    if (!file || busy) return;
    setBusy(intent);
    setProgress(0);
    setError("");
    const body = new FormData();
    body.set("file", file);
    body.set("intent", intent);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/import/findings");
    xhr.upload.onprogress = (event) =>
      event.lengthComputable &&
      setProgress(Math.round((event.loaded / event.total) * 70));
    xhr.onreadystatechange = () => {
      if (xhr.readyState !== XMLHttpRequest.DONE) return;
      setBusy(null);
      setProgress(100);
      let payload: Report & { error?: string };
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        setError("Respons server tidak dapat dibaca");
        return;
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        setError(payload.error || "Impor gagal");
        return;
      }
      setReport(payload);
      if (intent === "import" && payload.imported > 0)
        window.setTimeout(() => window.location.reload(), 1400);
    };
    xhr.onerror = () => {
      setBusy(null);
      setError("Koneksi terputus saat mengunggah file");
    };
    xhr.send(body);
  }

  return (
    <div className="space-y-5">
      <section className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-black">
              <FileSpreadsheet className="text-[var(--accent)]" />
              Unggah workbook
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
              Gunakan worksheet SUMMARY dengan struktur workbook SISOBER lama.
              Validasi tidak mengubah database.
            </p>
          </div>
          <a className="btn btn-secondary" href="/api/import/findings/template">
            Unduh template
          </a>
        </div>
        <input
          ref={input}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          onChange={(event) => {
            const next = event.target.files?.[0] || null;
            setFile(next);
            setReport(null);
            setError("");
          }}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="mt-5 flex min-h-36 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--line)] bg-white/70 p-6 text-center transition hover:border-[var(--accent)]"
        >
          <Upload className="text-[var(--accent)]" />
          <b className="mt-2">{file?.name || "Pilih Excel atau CSV"}</b>
          <span className="mt-1 text-xs text-[var(--muted)]">
            Maksimal 8 MB dan 1.500 baris
          </span>
        </button>
        {busy ? (
          <div className="mt-4" role="status">
            <div className="mb-2 flex justify-between text-xs font-bold">
              <span className="flex items-center gap-2">
                <LoaderCircle size={14} className="animate-spin" />
                {busy === "validate"
                  ? "Memvalidasi workbook"
                  : "Mengimpor temuan"}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}
        {error ? (
          <p className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertTriangle className="shrink-0" size={18} />
            {error}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            className="btn"
            disabled={!file || !!busy}
            onClick={() => send("validate")}
          >
            1. Validasi data
          </button>
          <button
            className="btn bg-[#b65a12]"
            disabled={
              !file ||
              !!busy ||
              !report ||
              report.ready === 0 ||
              report.errors > 0
            }
            onClick={() => send("import")}
          >
            2. Impor {report?.ready || 0} baris valid
          </button>
        </div>
        {report?.errors ? (
          <p className="mt-3 text-xs font-bold text-amber-800">
            Perbaiki seluruh error lalu validasi ulang. Impor dikunci agar data
            setengah matang tidak masuk.
          </p>
        ) : null}
      </section>
      {report ? (
        <section className="panel overflow-hidden">
          <div className="grid grid-cols-2 gap-px bg-[var(--line)] sm:grid-cols-5">
            {[
              ["Total", report.total],
              ["Siap", report.ready],
              ["Diimpor", report.imported],
              ["Dilewati", report.skipped],
              ["Error", report.errors],
            ].map(([label, value]) => (
              <div key={String(label)} className="bg-white p-4">
                <p className="text-xs font-bold uppercase text-[var(--muted)]">
                  {label}
                </p>
                <p className="mt-1 text-2xl font-black">{value}</p>
              </div>
            ))}
          </div>
          <div className="max-h-96 overflow-auto">
            <table>
              <thead>
                <tr>
                  <th>Baris Excel</th>
                  <th>Status</th>
                  <th>Hasil validasi</th>
                </tr>
              </thead>
              <tbody>
                {report.results.map((item) => (
                  <tr key={item.row}>
                    <td className="font-black">{item.row}</td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${item.status === "ERROR" ? "bg-red-50 text-red-700" : item.status === "SKIPPED" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}
                      >
                        {item.status === "ERROR" ? (
                          <AlertTriangle size={13} />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}{" "}
                        {item.status}
                      </span>
                    </td>
                    <td>{item.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
