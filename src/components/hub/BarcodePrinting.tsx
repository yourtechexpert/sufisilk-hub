import { useState, type FormEvent } from "react";
import { Barcode, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, PageHeader } from "./States";
import { LABEL_PRESETS, barcodeProblem, labelPreset, labelProblem, scannerValue, type LabelSettings } from "@/lib/barcodes";

type PreparedLabel = { code: string; title: string; svg: string; settings: LabelSettings; paper: string };
const papers: Record<string, string> = { thermal: "", a4: "A4", a5: "A5", shipping: "101.6mm 152.4mm" };

export function BarcodePrinting() {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [width, setWidth] = useState("60");
  const [height, setHeight] = useState("30");
  const [copies, setCopies] = useState("1");
  const [paper, setPaper] = useState("thermal");
  const [preset, setPreset] = useState("product-barcode");
  const [prepared, setPrepared] = useState<PreparedLabel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Every input change invalidates the output so a stale identifier cannot be printed.
  const invalidate = () => { setPrepared(null); setError(null); };

  async function generate(event: FormEvent) {
    event.preventDefault();
    const settings = { width: Number(width), height: Number(height), copies: Number(copies) };
    const problem = barcodeProblem(code) ?? labelProblem(settings);
    if (problem) { setError(problem); return; }
    if (title.length > 80) { setError("Label name must be 80 characters or fewer."); return; }
    setBusy(true);
    setError(null);
    try {
      const { default: bwipjs } = await import("bwip-js/browser");
      const svg = bwipjs.toSVG({ bcid: "code128", text: code, scale: 2, height: 10, includetext: true, paddingwidth: 10 });
      const viewBox = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
      const intrinsicWidth = Number(viewBox?.[1]);
      const intrinsicHeight = Number(viewBox?.[2]);
      // At scale 2, the narrowest module is 2 units; retain >=0.25 mm per module.
      const minimumWidth = intrinsicWidth / 8 + 4;
      const minimumHeight = intrinsicHeight / 8 + (title ? 12 : 6);
      if (!Number.isFinite(minimumWidth) || settings.width < minimumWidth || settings.height < minimumHeight) {
        setError(`This code needs at least ${Math.ceil(minimumWidth)} × ${Math.ceil(minimumHeight)} mm. Increase the label size or use a shorter approved identifier.`);
        return;
      }
      const pageSize = papers[paper];
      if (pageSize === undefined) { setError("Choose a supported paper size."); return; }
      setPrepared({ code, title, svg, settings, paper: pageSize || `${settings.width}mm ${settings.height}mm` });
    } catch {
      setError("The barcode could not be generated. Try again.");
    } finally { setBusy(false); }
  }

  function download() {
    if (!prepared) return;
    const url = URL.createObjectURL(new Blob([prepared.svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${prepared.code.replace(/[^a-zA-Z0-9_-]/g, "_")}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Barcode & printing" description="Internal identification labels" />
      <div className="grid gap-6 xl:grid-cols-[minmax(240px,360px)_minmax(0,1fr)]">
        <form onSubmit={(event) => void generate(event)} className="space-y-4" aria-label="Internal barcode label">
          <fieldset disabled={busy} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="internal-code">Internal barcode</Label>
            <Input id="internal-code" value={code} maxLength={80} autoComplete="off" onChange={(event) => { invalidate(); setCode(scannerValue(event.target.value)); }} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="label-name">Label name (optional)</Label>
            <Input id="label-name" value={title} maxLength={80} onChange={(event) => { invalidate(); setTitle(event.target.value); }} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="label-preset">Label type</Label>
            <Select value={preset} onValueChange={(value) => { invalidate(); setPreset(value); const size = labelPreset(value); if (size) { setWidth(String(size.width)); setHeight(String(size.height)); } }}><SelectTrigger id="label-preset"><SelectValue /></SelectTrigger><SelectContent>{LABEL_PRESETS.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label htmlFor="label-width">Width (mm)</Label><Input id="label-width" type="number" min={25} max={210} step="0.1" value={width} onChange={(event) => { invalidate(); setPreset("custom"); setWidth(event.target.value); }} /></div>
            <div className="space-y-2"><Label htmlFor="label-height">Height (mm)</Label><Input id="label-height" type="number" min={15} max={297} step="0.1" value={height} onChange={(event) => { invalidate(); setPreset("custom"); setHeight(event.target.value); }} /></div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="label-copies">Copies</Label><Input id="label-copies" type="number" min={1} max={100} value={copies} onChange={(event) => { invalidate(); setCopies(event.target.value); }} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="label-paper">Paper</Label>
            <Select value={paper} onValueChange={(value) => { invalidate(); setPaper(value); }}><SelectTrigger id="label-paper"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="thermal">Custom thermal label</SelectItem><SelectItem value="a4">A4</SelectItem><SelectItem value="a5">A5</SelectItem><SelectItem value="shipping">4 × 6 inch</SelectItem></SelectContent></Select>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy}><Barcode />{busy ? "Generating…" : "Generate label"}</Button>
          </fieldset>
        </form>
        <section className="min-w-0 space-y-4" aria-label="Label preview">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Print preview</h2>
            <div className="flex gap-2"><Button variant="outline" size="sm" disabled={!prepared} onClick={download}><Download />SVG</Button><Button variant="outline" size="sm" disabled={!prepared} onClick={() => window.print()}><Printer />Print / PDF</Button></div>
          </div>
          {prepared ? (
            <>
              <style>{`@media print { @page { size: ${prepared.paper}; margin: 0; } }`}</style>
              <div className="barcode-preview-sheet" data-print-sheet>
                {Array.from({ length: prepared.settings.copies }, (_, index) => (
                  <div key={index} className="barcode-print-label" style={{ width: `${prepared.settings.width}mm`, height: `${prepared.settings.height}mm` }}>
                    {prepared.title && <p>{prepared.title}</p>}
                    <img alt={`Code 128 barcode ${prepared.code}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(prepared.svg)}`} />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{prepared.settings.width} × {prepared.settings.height} mm · {prepared.settings.copies} {prepared.settings.copies === 1 ? "copy" : "copies"} · Code 128</p>
            </>
          ) : <EmptyState icon={Barcode} title="No label prepared" />}
        </section>
      </div>
    </div>
  );
}