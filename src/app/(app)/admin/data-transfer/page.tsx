import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { requireUserOrRedirect } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { BatchImporter } from "@/components/batch-importer";
export default async function DataTransfer() {
  const ctx = await requireUserOrRedirect();
  if (ctx.profile.role !== "SUPER_ADMIN") redirect("/dashboard");
  const [{ data: companies }, { data: categories }, { data: sections }] =
    await Promise.all([
      ctx.db.from("companies").select("id,code,name").order("code"),
      ctx.db.from("categories").select("id,name").order("name"),
      ctx.db.from("sections").select("id,name").order("name"),
    ]);
  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-black">Import / Export CSV</h1>
        <p className="text-sm text-[var(--muted)]">
          Satu format operasional untuk mengambil, memperbaiki, dan
          mengembalikan data SISOBER.
        </p>
      </header>
      <div className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <section className="panel h-fit p-5">
          <h2 className="flex items-center gap-2 font-black">
            <ArrowDownToLine className="text-[var(--accent)]" />
            Pilih data untuk diekspor
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Biarkan filter kosong untuk seluruh master data, atau kombinasikan
            filter berikut.
          </p>
          <form
            action="/api/export/findings.csv"
            method="get"
            className="mt-5 grid gap-3 sm:grid-cols-2"
          >
            <label className="text-xs font-bold">
              Mulai tanggal
              <input type="date" name="from" className="field mt-1" />
            </label>
            <label className="text-xs font-bold">
              Sampai tanggal
              <input type="date" name="to" className="field mt-1" />
            </label>
            <label className="text-xs font-bold">
              Status
              <select name="status" className="field mt-1">
                <option value="">Semua</option>
                {[
                  "OPEN",
                  "PENDING_VERIFICATION",
                  "REVISION_REQUIRED",
                  "CLOSED",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              Contractor
              <select name="company" className="field mt-1">
                <option value="">Semua</option>
                {companies?.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.code} — {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              Kategori
              <select name="category" className="field mt-1">
                <option value="">Semua</option>
                {categories?.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              Section
              <select name="section" className="field mt-1">
                <option value="">Semua</option>
                {sections?.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold sm:col-span-2">
              Cari nomor, unit, atau remarks
              <input
                name="q"
                className="field mt-1"
                placeholder="Contoh: DT STM HLG 893"
              />
            </label>
            <label className="text-xs font-bold sm:col-span-2">
              Atau SISOBER ID tertentu
              <textarea
                name="ids"
                className="field mt-1 min-h-24"
                placeholder={"SIS-2026-0001\nSIS-2026-0042"}
              />
              <span className="mt-1 block font-normal text-[var(--muted)]">
                Satu ID per baris. Jika diisi, hanya ID tersebut yang diekspor.
              </span>
            </label>
            <button className="btn sm:col-span-2">
              <ArrowDownToLine className="mr-2" size={16} />
              Unduh CSV
            </button>
          </form>
        </section>
        <div>
          <div className="mb-3 flex items-center gap-2">
            <ArrowUpFromLine className="text-[var(--accent)]" />
            <h2 className="font-black">Impor dan rekonsiliasi</h2>
          </div>
          <BatchImporter />
        </div>
      </div>
    </>
  );
}
