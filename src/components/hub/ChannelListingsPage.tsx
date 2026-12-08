import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { LISTING_CHANNELS, LISTING_CHANNEL_LABELS, type ChannelListingRow } from "@/lib/channel-listings";
import { channelListingAction, listChannelListings } from "@/lib/channel-listings.functions";
import { DataTable } from "./DataTable";
import { ReferenceSelect } from "./ReferenceSelect";
import { EmptyState, PageHeader } from "./States";
type Ch = (typeof LISTING_CHANNELS)[number];
export function ChannelListingsPage() {
  const { staff, configured } = useAuth(); const qc = useQueryClient();
  const [page, setPage] = useState(0); const [edit, setEdit] = useState<ChannelListingRow | null>(null);
  const [variation, setVariation] = useState(""); const [channel, setChannel] = useState<Ch>("website");
  const [sku, setSku] = useState(""); const [title, setTitle] = useState(""); const [desc, setDesc] = useState(""); const [cat, setCat] = useState("");
  const listFn = useServerFn(listChannelListings); const actFn = useServerFn(channelListingAction);
  const list = useQuery({ queryKey: ["channel-listings", staff?.user_id, page], enabled: configured && can(staff, "catalog.view"), queryFn: () => listFn({ data: { page } }) });
  const reset = () => { setEdit(null); setVariation(""); setChannel("website"); setSku(""); setTitle(""); setDesc(""); setCat(""); };
  const m = useMutation({ mutationFn: actFn, onSuccess: () => { toast.success("Listing updated"); reset(); void qc.invalidateQueries({ queryKey: ["channel-listings"] }); }, onError: (e) => toast.error(e instanceof Error ? e.message : "Listing refused") });
  const canEdit = can(staff, "catalog.edit"); const canPublish = can(staff, "catalog.publish");
  const start = (r: ChannelListingRow) => { setEdit(r); setVariation(r.variation_id); setChannel(r.channel as Ch); setSku(r.channel_sku); setTitle(r.title); setDesc(r.description); setCat(r.category_mapping); };
  return <>
    <PageHeader title="Product listings" description="One listing per variation and channel, with its own SKU, title, description and category mapping. Saving returns a listing to draft. Marking ready records review only; nothing is sent to Amazon, Flipkart, Myntra or the website until those connections exist." />
    {canEdit && <form className="grid gap-3 rounded-lg border p-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); m.mutate({ data: { action: "save", id: edit?.id, revision: edit?.revision, variation_id: variation, channel, channel_sku: sku, title, description: desc, category_mapping: cat } }); }}>
      <div className="space-y-2"><Label htmlFor="cl-variation">Variation</Label><ReferenceSelect id="cl-variation" kind="variations" value={variation} onChange={setVariation} disabled={!!edit} /></div>
      <div className="space-y-2"><Label htmlFor="cl-channel">Channel</Label><select id="cl-channel" className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={channel} disabled={!!edit} onChange={(e) => setChannel(e.target.value as Ch)}>{LISTING_CHANNELS.map((c) => <option key={c} value={c}>{LISTING_CHANNEL_LABELS[c]}</option>)}</select></div>
      <div className="space-y-2"><Label htmlFor="cl-sku">Channel SKU</Label><Input id="cl-sku" value={sku} maxLength={120} onChange={(e) => setSku(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="cl-cat">Marketplace category</Label><Input id="cl-cat" value={cat} maxLength={500} onChange={(e) => setCat(e.target.value)} /></div>
      <div className="space-y-2 md:col-span-2"><Label htmlFor="cl-title">Listing title</Label><Input id="cl-title" value={title} maxLength={500} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="space-y-2 md:col-span-2"><Label htmlFor="cl-desc">Listing description</Label><Textarea id="cl-desc" value={desc} maxLength={20000} onChange={(e) => setDesc(e.target.value)} /></div>
      <div className="flex gap-2 md:col-span-2"><Button type="submit" disabled={!variation || m.isPending}>{edit ? "Save changes" : "Add listing"}</Button>{edit && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>
    </form>}
    {list.isPending ? <Skeleton className="h-40" /> : list.isError ? <EmptyState icon={Store} title="Listings could not be loaded" action={<Button onClick={() => void list.refetch()}>Try again</Button>} /> :
      !list.data.rows.length && page === 0 ? <EmptyState icon={Store} title="No channel listings yet" /> :
      <DataTable rows={list.data.rows} rowKey={(r) => r.id} total={list.data.total} page={page} pageSize={25} onPageChange={setPage} columns={[
        { key: "sku", label: "Variation", render: (r) => <div><strong>{r.sku}</strong><p className="text-muted-foreground">{LISTING_CHANNEL_LABELS[r.channel as Ch] ?? r.channel}</p></div> },
        { key: "listing", label: "Listing", render: (r) => <div><p>{r.title || "No title"}</p><p className="text-muted-foreground">SKU {r.channel_sku || "not set"} · {r.category_mapping || "No category"}</p></div> },
        { key: "status", label: "Status", render: (r) => r.status },
        { key: "actions", label: "Actions", render: (r) => <div className="flex flex-wrap gap-2">{canEdit && <Button size="sm" variant="outline" onClick={() => start(r)}>Edit</Button>}{canPublish && r.status !== "ready" && <Button size="sm" onClick={() => m.mutate({ data: { action: "ready", id: r.id, revision: r.revision } })}>Mark ready</Button>}{canPublish && r.status === "ready" && <Button size="sm" variant="outline" onClick={() => m.mutate({ data: { action: "pause", id: r.id, revision: r.revision } })}>Pause</Button>}</div> },
      ]} />}
  </>;
}
