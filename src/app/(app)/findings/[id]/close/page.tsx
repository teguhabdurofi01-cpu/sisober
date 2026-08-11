import Link from "next/link";
import { AlertTriangle, CheckCircle2, FileText } from "lucide-react";
import { redirect } from "next/navigation";
import { requireUserOrRedirect as requireUser } from "@/lib/supabase/server";
import { submitClosure } from "@/app/actions";
import { EvidenceUploader } from "@/components/evidence-uploader";
import { EvidenceDeleteButton } from "@/components/evidence-delete-button";
import { SubmitButton } from "@/components/submit-button";
export default async function Close({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    ctx = await requireUser();
  if (ctx!.profile.role !== "CONTRACTOR") redirect(`/findings/${id}`);
  const [{ data: f }, { data: previous }] = await Promise.all([
    ctx!.db
      .from("findings")
      .select(
        "finding_number,current_status,evidence_requirement,unit_number,detailed_description",
      )
      .eq("id", id)
      .single(),
    ctx!.db
      .from("closure_submissions")
      .select("submission_number,verifier_note,reviewed_at")
      .eq("finding_id", id)
      .eq("status", "REJECTED")
      .order("submission_number", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (!f || !["OPEN", "REVISION_REQUIRED"].includes(f.current_status))
    redirect(`/findings/${id}`);
  const draft = await ctx!.db.rpc("get_or_create_closure_draft", { fid: id });
  if (draft.error)
    redirect(
      `/findings/${id}?error=${encodeURIComponent(draft.error.message)}`,
    );
  const { data: s, error } = await ctx!.db
    .from("closure_submissions")
    .select("*,closure_evidence(*)")
    .eq("id", draft.data)
    .single();
  if (error || !s)
    redirect(
      `/findings/${id}?error=${encodeURIComponent(error?.message || "Draft tidak tersedia")}`,
    );
  const uploaded = s.closure_evidence.filter(
    (x: any) => x.upload_status === "UPLOADED",
  );
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">
            {f.unit_number || "Tanpa nomor unit"}
          </p>
          <h1 className="text-2xl font-black">
            {f.current_status === "REVISION_REQUIRED"
              ? "Perbaiki proposal"
              : "Ajukan penutupan"}{" "}
            {f.finding_number}
          </h1>
          <p className="mt-1 text-sm">{f.detailed_description}</p>
        </div>
        <Link className="btn btn-secondary" href={`/findings/${id}`}>
          Kembali
        </Link>
      </div>
      {previous?.verifier_note && (
        <section className="mt-5 max-w-3xl rounded-xl border-2 border-red-200 bg-red-50 p-5">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-red-700" />
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-red-700">
                Alasan penolakan sebelumnya
              </p>
              <p className="mt-2 whitespace-pre-wrap font-bold text-red-950">
                {previous.verifier_note}
              </p>
              <p className="mt-2 text-xs text-red-700">
                Submission {previous.submission_number}
                {previous.reviewed_at
                  ? ` · ${new Date(previous.reviewed_at).toLocaleString("id-ID")}`
                  : ""}
              </p>
            </div>
          </div>
        </section>
      )}
      <div className="mt-6 grid max-w-5xl gap-5 lg:grid-cols-[1fr_.8fr]">
        <form action={submitClosure} className="panel space-y-4 p-5">
          <input type="hidden" name="submission_id" value={s.id} />
          <input type="hidden" name="finding_id" value={id} />
          <h2 className="font-bold">Rincian tindakan korektif</h2>
          <label className="block text-sm font-bold">
            Tindakan korektif
            <textarea
              className="field mt-1 min-h-36"
              name="corrective_action"
              defaultValue={s.corrective_action}
              required
              minLength={10}
              placeholder="Jelaskan perbaikan yang telah dilakukan"
            />
          </label>
          <label className="block text-sm font-bold">
            Tanggal selesai
            <input
              className="field mt-1"
              name="completion_date"
              type="date"
              defaultValue={s.completion_date}
              required
              max={new Date().toISOString().slice(0, 10)}
            />
          </label>
          <label className="block text-sm font-bold">
            Catatan kontraktor{" "}
            <span className="font-normal text-[var(--muted)]">(opsional)</span>
            <textarea
              className="field mt-1"
              name="submitter_note"
              defaultValue={s.submitter_note}
            />
          </label>
          <SubmitButton
            className="btn w-full"
            pendingLabel="Mengirim untuk verifikasi…"
          >
            {f.current_status === "REVISION_REQUIRED"
              ? "Kirim ulang untuk verifikasi"
              : "Kirim untuk verifikasi"}
          </SubmitButton>
        </form>
        <aside className="space-y-4">
          <section className="panel p-5">
            <h2 className="font-bold">Bukti penyelesaian</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Persyaratan: <b>{f.evidence_requirement}</b>
              {f.evidence_requirement === "REQUIRED"
                ? " — minimal satu file wajib berhasil diunggah."
                : ""}
            </p>
            <div className="mt-4">
              <EvidenceUploader submissionId={s.id} />
            </div>
            <div className="mt-4 space-y-2">
              {s.closure_evidence.map((e: any) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-white p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {e.upload_status === "UPLOADED" ? (
                      <CheckCircle2
                        className="shrink-0 text-emerald-700"
                        size={17}
                      />
                    ) : (
                      <FileText className="shrink-0 text-amber-700" size={17} />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {e.original_filename}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {e.evidence_type} · {e.upload_status}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {e.upload_status === "UPLOADED" && (
                      <Link
                        className="text-xs font-bold text-[var(--accent)]"
                        href={`/api/evidence/${e.id}`}
                        target="_blank"
                      >
                        Lihat
                      </Link>
                    )}
                    <EvidenceDeleteButton evidenceId={e.id} filename={e.original_filename}/>
                  </div>
                </div>
              ))}
              {!s.closure_evidence.length && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  Belum ada bukti diunggah.
                </p>
              )}
            </div>
          </section>
          <p className="text-xs text-[var(--muted)]">
            {uploaded.length} file siap dikirim bersama proposal.
          </p>
        </aside>
      </div>
    </>
  );
}
