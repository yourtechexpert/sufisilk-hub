import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Tags } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, PageHeader } from "./States";
import { ReferenceSelect } from "./ReferenceSelect";
import { listChannelPrices, saveChannelPrice } from "@/lib/channel-prices.functions";
import type { z } from "zod";
import { channelPriceInput, CHANNELS, channelNames, parsePrice, type ChannelPriceRow } from "@/lib/channel-prices";
import { formatInr, minorToInrText } from "@/lib/money";
import { useAuth } from "@/lib/auth";
import { can } from "@/lib/permissions";

export function ChannelPricesPage() {
  const { staff } = useAuth();
  const qc = useQueryClient();
  const list = useServerFn(listChannelPrices);
  const save = useServerFn(saveChannelPrice);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<ChannelPriceRow | null>(null);
  const [variation, setVariation] = useState("");
  const [channel, setChannel] = useState<string>("retail");
  const [price, setPrice] = useState("");
  const [minQty, setMinQty] = useState("1");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const manage = can(staff, "catalog.edit");
  const approve = can(staff, "catalog.publish");
  const query = useQuery({ queryKey: ["channel-prices", staff?.user_id, page], queryFn: () => list({ data: { page } }) });
  const mutation = useMutation({
    mutationFn: (input: z.input<typeof channelPriceInput>) => save({ data: input }),
    onSuccess: () => { toast.success("Price saved"); reset(); void qc.invalidateQueries({ queryKey: ["channel-prices"] }); },
    onError: (e) => setError(e instanceof Error ? e.message : "Price refused"),
  });
  function reset() { setEditing(null); setVariation(""); setChannel("retail"); setPrice(""); setMinQty("1"); setNotes(""); setError(""); }
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const minor = parsePrice(price);
    const qty = Number(minQty);
    if (!minor) { setError("Enter a price in rupees, up to two decimals."); return; }
    if (!Number.isInteger(qty) || qty < 1) { setError("Minimum quantity must be a whole number of 1 or more."); return; }
    if (!editing && !variation) { setError("Choose a variation."); return; }
    mutation.mutate(editing ? { action: "save", id: editing.id, revision: editing.revision, price_minor: minor, min_quantity: qty, notes } : { action: "save", variation_id: variation, channel: channel as (typeof CHANNELS)[number], price_minor: minor, min_quantity: qty, notes });
  }
  const rows = query.data?.rows ?? [];
  return (
    <div className="space-y-5">
      <PageHeader title="Channel prices" description="Retail, wholesale and marketplace prices per variation. New and edited prices stay in draft until approved." />
      {manage && (
        <form onSubmit={submit} className="grid gap-3 rounded-md border p-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Channel price">
          {!editing ? (<>
            <div className="space-y-2"><Label htmlFor="cp-variation">Variation</Label><ReferenceSelect id="cp-variation" kind="variations" value={variation} onChange={setVariation} /></div>
            <div className="space-y-2"><Label htmlFor="cp-channel">Channel</Label><Select value={channel} onValueChange={setChannel}><SelectTrigger id="cp-channel"><SelectValue /></SelectTrigger><SelectContent>{CHANNELS.map((c) => <SelectItem key={c} value={c}>{channelNames[c]}</SelectItem>)}</SelectContent></Select></div>
          </>) : <p className="text-sm sm:col-span-2">Editing {editing.sku} · {channelNames[editing.channel as keyof typeof channelNames]}</p>}
          <div className="space-y-2"><Label htmlFor="cp-price">Price (₹)</Label><Input id="cp-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="cp-qty">Minimum quantity</Label><Input id="cp-qty" type="number" min={1} value={minQty} onChange={(e) => setMinQty(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="cp-notes">Notes</Label><Input id="cp-notes" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          {error && <p role="alert" className="text-sm text-destructive sm:col-span-full">{error}</p>}
          <div className="flex gap-2 sm:col-span-full"><Button type="submit" disabled={mutation.isPending}>{editing ? "Save as draft" : "Add price"}</Button>{editing && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>
        </form>
      )}
      {query.isError ? <p role="alert" className="text-sm text-destructive">Channel prices could not be loaded.</p> : rows.length === 0 ? <EmptyState icon={Tags} title={query.isLoading ? "Loading…" : "No channel prices yet"} /> : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left"><tr><th className="p-2">SKU</th><th className="p-2">Channel</th><th className="p-2">Min qty</th><th className="p-2">Price</th><th className="p-2">Status</th><th className="p-2"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.sku}</td><td className="p-2">{channelNames[r.channel as keyof typeof channelNames]}</td><td className="p-2">{r.min_quantity}</td><td className="p-2">{formatInr(r.price_minor)}</td><td className="p-2 capitalize">{r.status}</td>
                <td className="p-2 text-right whitespace-nowrap">
                  {manage && <Button size="sm" variant="outline" onClick={() => { setEditing(r); setPrice(minorToInrText(r.price_minor)); setMinQty(String(r.min_quantity)); setNotes(r.notes); setError(""); }}>Edit</Button>}{" "}
                  {approve && r.status === "draft" && <Button size="sm" disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "approve", id: r.id, revision: r.revision })}>Approve</Button>}
                </td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      {(query.data?.total ?? 0) > 25 && <div className="flex gap-2"><Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={(page + 1) * 25 >= (query.data?.total ?? 0)} onClick={() => setPage(page + 1)}>Next</Button></div>}
    </div>
  );
}
