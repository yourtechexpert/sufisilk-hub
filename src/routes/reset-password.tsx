import { pageHead } from "@/lib/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/hub/AuthShell";
import { useAuth } from "@/lib/auth";
import { passwordProblem } from "@/lib/validation";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead("Set new password", "Set a new SUFISILK staff password using a valid recovery link."),
  component: Reset,
});

function Reset() {
  const { updatePassword, session, configured } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Open this page from the link in your reset email."
    >
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const pw = String(fd.get("password") ?? "");
          if (pw !== String(fd.get("confirm") ?? "")) return setError("Passwords don't match");
          const problem = passwordProblem(pw);
          if (problem) return setError(problem);
          const err = await updatePassword(pw);
          setError(err);
          if (!err) void navigate({ to: "/dashboard" });
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            disabled={!configured}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            disabled={!configured}
          />
        </div>
        {configured && !session && (
          <p className="text-sm text-muted-foreground">Waiting for a valid reset link…</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={!configured || !session}>
          Update password
        </Button>
      </form>
    </AuthShell>
  );
}
