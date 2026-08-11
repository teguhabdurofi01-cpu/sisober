import { createServiceClient, requireUser } from "@/lib/supabase/server";
import { driveStorage } from "@/lib/storage";
import { Readable } from "node:stream";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireUser();
  if (!ctx) return new Response("Unauthorized", { status: 401 });
  const { id } = await params,
    { data: e } = await ctx.db
      .from("closure_evidence")
      .select(
        "google_drive_file_id,mime_type,original_filename,storage_provider,storage_object_key",
      )
      .eq("id", id)
      .eq("upload_status", "UPLOADED")
      .single();
  if (!e) return new Response("Not found", { status: 404 });
  const storage = driveStorage(
      e.storage_provider || process.env.DRIVE_STORAGE_ADAPTER,
    ),
    download = new URL(req.url).searchParams.get("download") === "1",
    key = e.storage_object_key || e.google_drive_file_id;
  if (!key) return new Response("Not found", { status: 404 });
  if (e.storage_provider === "r2" && storage.createDownloadUrl)
    return Response.redirect(
      await storage.createDownloadUrl(
        key,
        e.original_filename,
        download ? "attachment" : "inline",
      ),
      302,
    );
  const file = await storage.open(key),
    body = Readable.toWeb(file.stream as Readable) as ReadableStream;
  return new Response(body, {
    headers: {
      "Content-Type": file.mimeType || e.mime_type,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(e.original_filename)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = await requireUser();
  if (!ctx) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { data: e, error } = await ctx.db
    .from("closure_evidence")
    .select(
      "id,uploaded_by,storage_provider,storage_object_key,google_drive_file_id,closure_submissions!inner(status,submitted_by)",
    )
    .eq("id", id)
    .single();
  if (error || !e)
    return Response.json({ error: "Bukti tidak ditemukan" }, { status: 404 });
  const submission = Array.isArray(e.closure_submissions)
    ? e.closure_submissions[0]
    : e.closure_submissions;
  if (
    e.uploaded_by !== ctx.user.id ||
    submission?.submitted_by !== ctx.user.id ||
    submission?.status !== "DRAFT"
  )
    return Response.json(
      {
        error:
          "Bukti hanya dapat dihapus oleh pengunggah sebelum proposal dikirim",
      },
      { status: 403 },
    );
  const provider =
    e.storage_provider || process.env.DRIVE_STORAGE_ADAPTER || "mock";
  const key =
    provider === "r2"
      ? e.storage_object_key
      : e.google_drive_file_id || e.storage_object_key;
  try {
    if (key) await driveStorage(provider).remove(key);
  } catch (err) {
    return Response.json(
      {
        error: `File gagal dihapus dari penyimpanan: ${err instanceof Error ? err.message : "kesalahan tidak dikenal"}`,
      },
      { status: 502 },
    );
  }
  const removed = await createServiceClient()
    .from("closure_evidence")
    .delete()
    .eq("id", id);
  if (removed.error)
    return Response.json({ error: removed.error.message }, { status: 500 });
  return Response.json({ ok: true });
}
