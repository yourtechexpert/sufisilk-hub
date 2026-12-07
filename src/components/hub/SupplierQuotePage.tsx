import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  supplierRequestView,
  supplierResponse,
  supplierToken,
  type SupplierRequestView,
} from "@/lib/supplier-links";
import { formatInr, inrToMinorUnits } from "@/lib/money";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
type FormLine = {
  material_id: string;
  price: string;
  minimum: string;
  valid: string;
  name: string;
  remarks: string;
};
export function SupplierQuotePage() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [request, setRequest] = useState<SupplierRequestView | null>(null);
  const [lines, setLines] = useState<FormLine[]>([]);
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    if (supplierToken.safeParse(fragment).success) setToken(fragment);
    window.history.replaceState(window.history.state, "", window.location.pathname);
    setReady(true);
  }, []);
  async function load() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/public/supplier-quote", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error(
          "This request is expired, revoked or unavailable. Ask SUFISILK for a new link.",
        );
      const data = supplierRequestView.parse(await response.json());
      setRequest(data);
      setSubmitted(data.status !== "open");
      setLines(
        data.items.map((item) => ({
          material_id: item.material_id,
          price: "",
          minimum: "",
          valid: "",
          name: item.reference_fragrance_name,
          remarks: "",
        })),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request unavailable");
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const data = supplierResponse.parse({
        lines: lines.map((l) => ({
          material_id: l.material_id,
          unit_price_minor: l.price.trim() ? inrToMinorUnits(l.price) : null,
          minimum_quantity: l.minimum.trim() || null,
          valid_until: l.valid || null,
          supplier_fragrance_name: l.name,
          remarks: l.remarks,
        })),
        remarks,
      });
      const response = await fetch("/api/public/supplier-quote", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok)
        throw new Error("Response refused. Check the link, minimum quantities and price validity.");
      setSubmitted(true);
      setDirty(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check response details");
    } finally {
      setBusy(false);
    }
  }
  function edit(i: number, key: keyof FormLine, value: string) {
    setDirty(true);
    setLines((v) => v.map((l, j) => (i === j ? { ...l, [key]: value } : l)));
  }
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-2xl font-semibold">SUFISILK supplier quotation</h1>
      <p className="text-sm text-muted-foreground">
        This private link is limited to one supplier request. Existing reference prices are
        read-only. Suggested prices are optional and need staff review; competitors’ prices are
        never shown. Anyone with this link can access this request until it expires or is revoked.
        Do not forward it.
      </p>
      <UnsavedChangesDialog
        dirty={dirty && !submitted}
        description="Your supplier response has not been submitted."
      />
      {ready && !request && (
        <Button disabled={!token || busy} onClick={() => void load()}>
          {busy ? "Opening…" : "Open private request"}
        </Button>
      )}
      {ready && !token && (
        <p>
          Open the original private link provided by SUFISILK. No account or password is required.
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {request && (
        <>
          <h2 className="text-xl font-semibold">{request.title}</h2>
          <p className="text-sm">
            Expires:{" "}
            {new Date(request.expires_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
            (India time)
          </p>
          {submitted ? (
            <p role="status">
              Response submitted. SUFISILK will review it; no reference prices have been changed.
            </p>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <fieldset disabled={busy} className="space-y-5">
                {request.items.map((item, i) => {
                  const line = lines[i];
                  if (!line) return null;
                  return (
                    <section
                      key={item.material_id}
                      className="space-y-3 rounded-lg border bg-card p-4"
                    >
                      <h3 className="font-semibold">
                        {item.name} · requested {item.quantity} {item.unit}
                      </h3>
                      <p>
                        Reference price (read-only):{" "}
                        {item.reference_price_minor === null
                          ? "Not supplied"
                          : `${formatInr(item.reference_price_minor)} / ${item.unit}`}
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            ["price", `Suggested price per ${item.unit} (INR, optional)`],
                            ["minimum", "Minimum quantity (required only with a price)"],
                            ["valid", "Price valid until (required only with a price)"],
                            ["name", "Original supplier fragrance name"],
                          ] as const
                        ).map(([key, label]) => (
                          <div key={key}>
                            <Label htmlFor={`quote-${key}-${i}`}>{label}</Label>
                            <Input
                              id={`quote-${key}-${i}`}
                              type={key === "valid" ? "date" : "text"}
                              value={line[key]}
                              onChange={(e) => edit(i, key, e.target.value)}
                            />
                          </div>
                        ))}
                      </div>
                      <Label htmlFor={`quote-remarks-${i}`}>Material remarks (optional)</Label>
                      <Textarea
                        id={`quote-remarks-${i}`}
                        value={line.remarks}
                        maxLength={1000}
                        onChange={(e) => edit(i, "remarks", e.target.value)}
                      />
                    </section>
                  );
                })}
                <div>
                  <Label htmlFor="supplier-remarks">General remarks (optional)</Label>
                  <Textarea
                    id="supplier-remarks"
                    value={remarks}
                    maxLength={2000}
                    onChange={(e) => {
                      setRemarks(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
                <Button>{busy ? "Submitting…" : "Submit quotation response"}</Button>
              </fieldset>
            </form>
          )}
        </>
      )}
    </main>
  );
}
