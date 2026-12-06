import { pageHead } from "@/lib/page-head";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/hub/AuthShell";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Sign in", "Secure staff sign-in to SUFISILK Business Hub."),
  component: Login,
});

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

function Login() {
  const { signIn, configured, session } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) void navigate({ to: "/dashboard" });
  }, [session, navigate]);

  return (
    <AuthShell title="Sign in" subtitle="Use your SUFISILK staff account.">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const parsed = schema.safeParse({ email: fd.get("email"), password: fd.get("password") });
          if (!parsed.success)
            return setError(parsed.error.issues[0]?.message ?? "Check your details");
          setBusy(true);
          const err = await signIn(parsed.data.email, parsed.data.password);
          setBusy(false);
          setError(err);
          if (!err) void navigate({ to: "/dashboard" });
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" disabled={!configured} />
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            disabled={!configured}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={!configured || busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        {!configured && (
          <Button asChild variant="outline" className="w-full">
            <Link to="/dashboard">Preview the Hub in setup mode</Link>
          </Button>
        )}
      </form>
    </AuthShell>
  );
}
