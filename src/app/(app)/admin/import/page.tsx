import { redirect } from "next/navigation";
import { FileUp } from "lucide-react";
import { requireUserOrRedirect } from "@/lib/supabase/server";
import { BatchImporter } from "@/components/batch-importer";

export default async function ImportPage() {
  const ctx = await requireUserOrRedirect();
  if (ctx.profile.role !== "SUPER_ADMIN") redirect("/dashboard");
  return (
    <>
      <header className="mb-6 flex items-center gap-3">
        <FileUp className="text-[var(--accent)]" />
        <div>
          <h1 className="text-2xl font-black">Impor batch temuan</h1>
          <p className="text-sm text-[var(--muted)]">
            Validasi dahulu, lalu masukkan ratusan temuan dalam satu alur yang
            terkontrol.
          </p>
        </div>
      </header>
      <BatchImporter />
    </>
  );
}
