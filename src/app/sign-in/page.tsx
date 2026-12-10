"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CircleDot, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authClient, signIn } from "@/lib/auth-client";

export default function SignInPage() {
  return (
    <Suspense fallback={<main className="min-h-svh bg-background p-6"><div className="mx-auto mt-24 h-[420px] max-w-[440px] animate-pulse rounded-3xl border border-gold/40 bg-white" /></main>}>
      <SignInContent />
    </Suspense>
  );
}

type Role = "admin" | "vendor" | "customer";

function dashboardPath(role: unknown) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  if (role === "customer") return "/dashboard/customer";
  return "/dashboard";
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const oauthError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (oauthError) toast.error(oauthError);
  }, [oauthError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn.email({ email: email.trim(), password });
      if (result.error) throw new Error(result.error.message);

      const sessionResult = await authClient.getSession();
      if (sessionResult.error || !sessionResult.data?.user) {
        throw new Error(sessionResult.error?.message || "Could not load your account details.");
      }

      const user = sessionResult.data.user as typeof sessionResult.data.user & { role?: Role; isBlocked?: boolean };
      if (user.isBlocked) {
        toast.error("Your account has been blocked.");
        router.replace("/blocked");
        return;
      }

      toast.success("Signed in");
      setSuccess(true);
      const safeCallback = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : null;
      router.replace(safeCallback || dashboardPath(user.role));
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Unable to sign in.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
        errorCallbackURL: `${window.location.origin}/sign-in`,
      });
      if (result.error) toast.error(result.error.message || "Google sign-in failed.");
    } catch (googleError) {
      toast.error(googleError instanceof Error ? googleError.message : "Google sign-in failed.");
    }
  }

  return (
    <main className="flex min-h-svh items-center bg-[#fbf1f0] px-3 py-3 sm:px-6 sm:py-4">
      <Card className="mx-auto w-full max-w-[560px] rounded-[1.75rem] border border-gold/30 bg-white px-5 py-6 shadow-[0_20px_70px_-45px_rgba(90,18,38,0.28)] sm:px-8 sm:py-7 lg:px-10">
          <Link href="/" className="inline-flex items-center gap-3 font-serif text-2xl font-bold text-wine"><CircleDot aria-hidden="true" className="size-6" />WedPlan</Link>
          <header className="mt-6">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-gold-dark">A little closer to your day</p>
            <h1 className="mt-1.5 font-serif text-3xl leading-tight text-foreground sm:text-4xl">Welcome back</h1>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Sign in to pick up where you left off.</p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-gold/40 bg-white px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-primary/30" />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-gold/40 bg-white py-3 pl-4 pr-12 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-primary/30" />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-2 top-1/2 mt-0.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-wine focus-visible:outline-2 focus-visible:outline-primary">
                  {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting || success} className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm hover:bg-wine">
              {isSubmitting ? "Signing in..." : success ? "Signed in" : "Sign in"}
            </Button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {success && <p role="status" className="text-sm text-olive">You’re signed in.</p>}
          </form>

          <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-gold/30" />or<span className="h-px flex-1 bg-gold/30" /></div>
          <Button type="button" variant="outline" onClick={handleGoogleSignIn} className="h-10 w-full rounded-full border-gold/50 bg-white text-sm text-wine hover:bg-secondary hover:text-wine">
            <span aria-hidden="true" className="font-bold text-base">G</span>Continue with Google
          </Button>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            New here? <Link href="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">Create an account</Link>
          </p>
      </Card>
    </main>
  );
}
