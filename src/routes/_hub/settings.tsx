import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/hub/States";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { can } from "@/lib/permissions";
import { DEFAULT_SETTINGS, settingsSchema, type Settings } from "@/lib/settings-schema";

export const Route = createFileRoute("/_hub/settings")({
  head: () =>
    pageHead("System settings", "Private SUFISILK business details, branding and configuration."),
  component: SettingsPage,
});

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function SettingsPage() {
  const { configured, staff } = useAuth();
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const editable = configured && can(staff, "settings.manage");
  const [form, setForm] = useState<Settings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);

  const requireClient = async () => {
    const sb = getSupabase();
    if (!sb) throw new Error("Not connected");
    return sb;
  };
  const loaded = useQuery({
    queryKey: ["business_settings"],
    enabled: configured,
    queryFn: async () => {
      const { data, error: e } = await (
        await requireClient()
      )
        .from("business_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (e) throw new Error("Could not load settings");
      return data ? settingsSchema.parse(data) : DEFAULT_SETTINGS;
    },
  });
  useEffect(() => {
    if (loaded.data) setForm(loaded.data);
  }, [loaded.data]);

  const save = useMutation({
    mutationFn: async (s: Settings) => {
      const { error: e } = await (await requireClient()).rpc("update_business_settings", { p: s });
      if (e) throw new Error(e.message);
    },
    onSuccess: () => {
      toast.success("Settings saved");
      void qc.invalidateQueries({ queryKey: ["business_settings"] });
      void qc.invalidateQueries({ queryKey: ["audit_logs"] });
    },
    onError: () => toast.error("Settings could not be saved."),
  });

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <><form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const r = settingsSchema.safeParse(form);
        if (!r.success)
          return setError(
            `${r.error.issues[0]?.path.join(".") ?? "Field"}: ${r.error.issues[0]?.message ?? "invalid"}`,
          );
        setError(null);
        save.mutate(r.data);
      }}
    >
      <PageHeader
        title="System settings"
        description={
          editable
            ? "Business details, branding and security."
            : "Read only — saving needs the settings permission and a connected database."
        }
        actions={
          <Button type="submit" size="sm" disabled={!editable || save.isPending}>
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        }
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business</CardTitle>
            <CardDescription>General Hub identity and contact preferences. Official legal seller details are managed separately in the shared legal record.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field id="bn" label="Business name">
              <Input
                id="bn"
                value={form.business_name}
                disabled={!editable}
                onChange={(e) => set("business_name", e.target.value)}
              />
            </Field>
            <Field id="be" label="Business email">
              <Input
                id="be"
                type="email"
                value={form.business_email}
                disabled={!editable}
                onChange={(e) => set("business_email", e.target.value)}
              />
            </Field>
            <Field id="cur" label="Currency">
              <Input id="cur" value="INR — Indian Rupee" disabled />
            </Field>
            <Field id="tz" label="Timezone">
              <Input id="tz" value="Asia/Kolkata (IST)" disabled />
            </Field>
            <Field id="co" label="Country">
              <Input id="co" value="India" disabled />
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Branding</CardTitle>
            <CardDescription>How SUFISILK appears inside the Hub.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field id="bd" label="Brand display name">
              <Input
                id="bd"
                value={form.brand_display_name}
                disabled={!editable}
                onChange={(e) => set("brand_display_name", e.target.value)}
              />
            </Field>
            <Field id="bt" label="Brand tagline">
              <Input
                id="bt"
                value={form.brand_tagline}
                disabled={!editable}
                onChange={(e) => set("brand_tagline", e.target.value)}
              />
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Security</CardTitle>
            <CardDescription>Applies to every staff account.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Field id="st" label="Session timeout (minutes) — enforcement pending">
              <Input
                id="st"
                type="number"
                min={15}
                max={1440}
                value={form.session_timeout_minutes}
                disabled
                onChange={(e) => set("session_timeout_minutes", Number(e.target.value))}
              />
            </Field>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="mfa">
                Require two-step verification — enrollment not implemented
              </Label>
              <Switch
                id="mfa"
                checked={form.require_mfa_for_admins}
                disabled
                onCheckedChange={(v) => set("require_mfa_for_admins", v)}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your preferences</CardTitle>
            <CardDescription>Saved on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="dark">Dark mode</Label>
              <Switch id="dark" checked={theme === "dark"} onCheckedChange={toggle} />
            </div>
          </CardContent>
        </Card>
      </div>
    </form><p className="mt-5"><Link to="/admin/business" search={{q:"",page:0}} className="text-primary underline">Manage official business, GST and private compliance documents</Link></p></>
  );
}
