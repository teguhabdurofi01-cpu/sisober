"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Trash2 } from "lucide-react";

export function EvidenceDeleteButton({
  evidenceId,
  filename,
}: {
  evidenceId: string;
  filename: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (
      busy ||
      !window.confirm(
        `Hapus bukti "${filename}"? File akan dihapus permanen dari penyimpanan.`,
      )
    )
      return;
    setBusy(true);
    const response = await fetch(`/api/evidence/${evidenceId}`, {
      method: "DELETE",
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      window.alert(body.error || "Bukti tidak dapat dihapus");
      setBusy(false);
      return;
    }
    router.refresh();
  }
  return (
    <button
      type="button"
      onClick={remove}
      disabled={busy}
      className="inline-flex items-center gap-1 text-xs font-bold text-red-700 disabled:opacity-50"
      aria-label={`Hapus ${filename}`}
    >
      {busy ? (
        <LoaderCircle size={14} className="animate-spin" />
      ) : (
        <Trash2 size={14} />
      )}{" "}
      Hapus
    </button>
  );
}
