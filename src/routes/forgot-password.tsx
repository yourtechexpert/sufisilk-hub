import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/hub/AuthShell";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Reset password", "Request a secure SUFISILK staff password reset."),
  component: Forgot,
});

function Forgot() {
  const { requestReset, configured } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <AuthShell title="Forgot password" subtitle="We'll email you a link to set a new password.">
      {sent ? (
        <p className="text-sm">
          If that email belongs to a staff account, a reset link is on its way.
        </p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const email = z.email().safeParse(new FormData(e.currentTarget).get("email"));
            if (!email.success) return setError("Enter a valid email");
            const err = await requestReset(email.data);
            setError(err);
            if (!err) setSent(true);
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" disabled={!configured} />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={!configured}>
            Send reset link
          </Button>
        </form>
      )}
      <Link
        to="/login"
        className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground"
      >
        Back to sign in
      </Link>
    </AuthShell>
  );
}
