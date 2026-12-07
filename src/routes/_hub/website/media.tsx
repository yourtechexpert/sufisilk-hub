import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { pageHead } from "@/lib/page-head";
import { PageHeader, EmptyState } from "@/components/hub/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { getSupabase } from "@/lib/supabase";
import { imageFileProblem, uniqueImagePath } from "@/lib/file-validation";

export const Route = createFileRoute("/_hub/website/media")({
  head: () => pageHead("Media Library", "Private SUFISILK website media."),
  component: MediaLibrary,
});

const BUCKET = "media";

function MediaLibrary() {
  const { configured, staff } = useAuth();
  const qc = useQueryClient();
  const allowed = configured && can(staff, "content.manage");
  const [q, setQ] = useState("");
  const files = useQuery({
    queryKey: ["media", staff?.user_id],
    enabled: allowed,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb || !staff) throw new Error("Not connected");
      const { data, error } = await sb.storage.from(BUCKET).list(staff.user_id, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
      if (error) throw new Error("Media could not be loaded");
      const items = (data ?? []).filter((f) => f.id);
      if (!items.length) return [];
      const paths = items.map((f) => `${staff.user_id}/${f.name}`);
      const { data: signed } = await sb.storage.from(BUCKET).createSignedUrls(paths, 3600);
      return items.map((f, i) => ({ name: f.name, path: paths[i] ?? "", size: Number(f.metadata?.["size"] ?? 0), url: signed?.[i]?.signedUrl ?? null }));
    },
  });
  const upload = useMutation({
    mutationFn: async (list: File[]) => {
      const sb = getSupabase();
      if (!sb || !staff) throw new Error("Not connected");
      for (const file of list) {
        const problem = imageFileProblem(file);
        if (problem) throw new Error(`${file.name}: ${problem}`);
      }
      for (const file of list) {
        const { error } = await sb.storage.from(BUCKET).upload(uniqueImagePath(staff.user_id, file.type, crypto.randomUUID()), file, { contentType: file.type });
        if (error) throw new Error(`${file.name} could not be uploaded`);
      }
    },
    onSuccess: () => { toast.success("Upload complete"); void qc.invalidateQueries({ queryKey: ["media"] }); },
    onError: (e) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async (path: string) => {
      const { error } = await getSupabase()!.storage.from(BUCKET).remove([path]);
      if (error) throw new Error("File could not be deleted");
    },
    onSuccess: () => { toast.success("File deleted"); void qc.invalidateQueries({ queryKey: ["media"] }); },
    onError: (e) => toast.error(e.message),
  });
  const shown = (files.data ?? []).filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="space-y-4">
      <PageHeader
        title="Media Library"
        description="Private image storage. Files are shown through temporary links; storefront publishing is not enabled yet."
        actions={
          <label className={allowed && !upload.isPending ? "cursor-pointer" : "pointer-events-none opacity-50"}>
            <span className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">{upload.isPending ? "Uploading…" : "Upload images"}</span>
            <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif" className="sr-only" aria-label="Upload images" disabled={!allowed || upload.isPending} onChange={(e) => { const l = Array.from(e.target.files ?? []); e.target.value = ""; if (l.length) upload.mutate(l); }} />
          </label>
        }
      />
      <Input aria-label="Search media" placeholder="Search media" value={q} onChange={(e) => setQ(e.target.value)} />
      {!allowed ? <EmptyState icon={ImageIcon} title="Authorized staff access required" />
        : files.isPending ? <Skeleton className="h-40 w-full" />
        : files.isError ? <EmptyState icon={ImageIcon} title="Media could not be loaded" action={<Button variant="outline" onClick={() => void files.refetch()}>Try again</Button>} />
        : !shown.length ? <EmptyState icon={ImageIcon} title="No images yet">Upload PNG, JPEG, WebP or AVIF images up to 5 MB.</EmptyState>
        : <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{shown.map((f) => (
            <li key={f.path} className="overflow-hidden rounded-lg border bg-card">
              <div className="aspect-square bg-muted">{f.url && <img src={f.url} alt={f.name} loading="lazy" className="size-full object-cover" />}</div>
              <div className="space-y-2 p-2">
                <p className="truncate text-xs" title={f.name}>{f.name}</p>
                <p className="text-xs text-muted-foreground">{(f.size / 1024).toFixed(0)} KB</p>
                <Button size="sm" variant="outline" className="w-full" disabled={remove.isPending} onClick={() => { if (window.confirm(`Delete ${f.name}? This cannot be undone.`)) remove.mutate(f.path); }}>Delete</Button>
              </div>
            </li>))}</ul>}
    </div>
  );
}
