"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authClient, signIn } from "@/lib/auth-client";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type SignInValues = z.infer<typeof signInSchema>;

const fieldClass = "mt-1.5 h-12 w-full rounded-full border border-gold/40 bg-white px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30";

function safeCallbackUrl(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : null;
}

function dashboardPath(role: unknown) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInValues) {
    setServerError("");
    try {
      const result = await signIn.email({ email: values.email.trim(), password: values.password });
      if (result.error) throw new Error(result.error.message || "Could not sign in.");

      const sessionResult = await authClient.getSession();
      const userRole = (sessionResult.data?.user as { role?: string } | undefined)?.role;
      const destination = safeCallbackUrl(searchParams.get("callbackUrl")) ?? dashboardPath(userRole);
      toast.success("Signed in successfully");
      router.replace(destination);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not sign in.";
      setServerError(message);
      toast.error(message);
    }
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    setServerError("");
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (result.error) throw new Error(result.error.message || "Google sign-in failed.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Google sign-in failed.";
      setServerError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card className="rounded-3xl border border-gold/40 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-7">
        <p className="text-[0.68rem] font-bold uppercase text-gold-dark">Your plans are waiting</p>
        <h1 className="mt-2 font-serif text-3xl text-foreground">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to pick up where you left off.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="signin-email" className="text-sm font-medium text-foreground">Email</label>
          <div className="relative">
            <Mail aria-hidden="true" className="absolute left-4 top-[1.15rem] size-4 text-olive" />
            <input id="signin-email" type="email" autoComplete="email" placeholder="you@example.com" className={`${fieldClass} pl-11`} aria-invalid={Boolean(errors.email)} {...register("email")} />
          </div>
          {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="signin-password" className="text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <LockKeyhole aria-hidden="true" className="absolute left-4 top-[1.15rem] size-4 text-olive" />
            <input id="signin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password" className={`${fieldClass} px-11`} aria-invalid={Boolean(errors.password)} {...register("password")} />
            <Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-2 size-8 rounded-full text-muted-foreground hover:bg-secondary">
              {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
            </Button>
          </div>
          {errors.password && <p className="mt-1.5 text-xs text-destructive">{errors.password.message}</p>}
        </div>

        {serverError && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{serverError}</p>}
        <Button type="submit" disabled={isSubmitting || isGoogleLoading} className="h-12 w-full rounded-full bg-primary text-white hover:bg-wine">
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <Button type="button" variant="outline" disabled={isSubmitting || isGoogleLoading} onClick={handleGoogleSignIn} className="h-12 w-full rounded-full border-gold/50 text-wine hover:bg-blush">
        <span aria-hidden="true" className="font-bold text-base">G</span>{isGoogleLoading ? "Connecting..." : "Continue with Google"}
      </Button>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here? <Link href="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </Card>
  );
}