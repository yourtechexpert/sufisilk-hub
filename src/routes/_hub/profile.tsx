import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/hub/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { ROLE_LABELS } from "@/lib/permissions";
import { passwordProblem } from "@/lib/validation";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/_hub/profile")({
  head: () =>
    pageHead(
      "Your profile",
      "SUFISILK staff profile, personal appearance and account preferences.",
    ),
  component: Profile,
});
function Profile() {
  const { staff, session, updatePassword } = useAuth();
  const { preference, setPreference } = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-6">
      <PageHeader title="Your profile" description={staff?.email ?? "Not signed in"} />
      <section className="space-y-4 border-t pt-4">
        <h2 className="text-sm font-semibold">Staff account</h2>
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          {[
            ["Name", staff?.full_name ?? ""],
            ["Email", staff?.email ?? ""],
            ["Role", staff?.role ? ROLE_LABELS[staff.role] : "Not assigned"],
            ["Account status", staff?.status ?? "Not signed in"],
          ].map(([label, value]) => (
            <div key={label} className="space-y-1.5">
              <Label>{label}</Label>
              <Input aria-label={label} value={value} readOnly disabled />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Profile editing and cross-device preferences await database inspection.
        </p>
      </section>
      <section className="space-y-3 border-t pt-4">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <div className="max-w-xs space-y-1.5">
          <Label htmlFor="appearance">Appearance on this device</Label>
          <Select
            value={preference}
            onValueChange={(v) => {
              if (v === "light" || v === "dark" || v === "system") setPreference(v);
            }}
          >
            <SelectTrigger id="appearance">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>
      <section className="space-y-3 border-t pt-4">
        <h2 className="text-sm font-semibold">Change password</h2>
        <form
          className="max-w-sm space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!session || !staff || staff.status !== "active") return;
            const form = e.currentTarget;
            const fd = new FormData(form);
            const pw = String(fd.get("password") ?? "");
            const problem = passwordProblem(pw);
            if (problem) return setError(problem);
            if (pw !== fd.get("confirm")) return setError("Passwords don't match");
            setBusy(true);
            setError(null);
            try {
              const err = await updatePassword(pw);
              if (err) setError("Your password could not be changed. Sign in again and retry.");
              else {
                form.reset();
                toast.success("Password changed");
              }
            } catch {
              setError("Your password could not be changed. Try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              disabled={!session || busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              disabled={!session || busy}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button disabled={!session || busy} type="submit">
            {busy ? "Changing…" : "Change password"}
          </Button>
        </form>
      </section>
      <section className="border-t pt-4">
        <h2 className="text-sm font-semibold">Multi-factor authentication</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Not implemented. Enrollment and recovery must be verified before mandatory enforcement.
        </p>
      </section>
    </div>
  );
}
