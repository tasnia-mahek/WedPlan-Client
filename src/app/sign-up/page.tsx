"use client";

import Link from "next/link";
import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Check, CircleDot, Heart, Store, Upload, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { signIn, signUp } from "@/lib/auth-client";

type AccountRole = "customer" | "vendor";

export default function SignUpPage() {
  return (
    <Suspense fallback={<main className="min-h-svh bg-[#fbf1f0] p-6"><div className="mx-auto mt-16 h-[520px] max-w-[720px] animate-pulse rounded-3xl border border-gold/40 bg-white" /></main>}>
      <SignUpContent />
    </Suspense>
  );
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AccountRole>(searchParams.get("role") === "vendor" ? "vendor" : "customer");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const passwordRules = [
    { label: "At least 6 characters", passes: password.length >= 6 },
    { label: "One uppercase letter", passes: /[A-Z]/.test(password) },
    { label: "One lowercase letter", passes: /[a-z]/.test(password) },
  ];

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setProfileImage(null);
      setImagePreview("");
      return;
    }
    if (!(["image/jpeg", "image/png"].includes(file.type)) || file.size > 2 * 1024 * 1024) {
      setError("Choose a JPG or PNG image under 2MB.");
      event.target.value = "";
      setProfileImage(null);
      setImagePreview("");
      return;
    }

    setError("");
    setProfileImage(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(typeof reader.result === "string" ? reader.result : "");
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!fullName.trim() || !email.trim() || !password) {
      setError("Please complete all fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (!passwordRules.every((rule) => rule.passes)) {
      setError("Your password must meet all three requirements.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      if (result.error) throw new Error(result.error.message);

      setSuccess(true);
      toast.success("Account created");
      if (profileImage) {
        try {
          const uploadForm = new FormData();
          uploadForm.append("image", profileImage);
          const uploaded = await apiRequest<{ url: string }>("/api/uploads/image", {
            method: "POST",
            body: uploadForm,
          });
          await apiRequest("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: uploaded.url }),
          });
        } catch (photoError) {
          const detail = photoError instanceof Error ? ` ${photoError.message}` : "";
          toast.error(`Your account was created, but the profile photo could not be saved.${detail}`);
        }
      }

      router.replace(role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Unable to create your account.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    const result = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
      errorCallbackURL: `${window.location.origin}/sign-in`,
    });
    if (result.error) {
      const message = result.error.message || "Google sign-up failed.";
      setError(message);
      toast.error(message);
    }
  }

  const fieldClass = "mt-0.5 h-9 w-full rounded-xl border border-gold/40 bg-white px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-primary/30";

  return (
    <main className="min-h-[calc(100svh-2px)] bg-[#fbf1f0] px-2 py-0 sm:px-5">
      <Card className="mx-auto w-full max-w-[720px] rounded-[1.5rem] border border-gold/30 bg-white px-4 py-3 shadow-[0_20px_70px_-45px_rgba(90,18,38,0.28)] sm:px-7 sm:py-3 lg:px-9">
        <Link href="/" className="inline-flex items-center gap-2 font-serif text-lg font-bold text-wine"><CircleDot aria-hidden="true" className="size-4.5" />WedPlan</Link>
        <header className="mt-2">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-dark">A little closer to your day</p>
          <h1 className="mt-1 font-serif text-2xl leading-tight text-foreground sm:text-3xl">Create your account</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">Start bringing your wedding plans together.</p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-2.5 space-y-2">
          <fieldset>
            <legend className="sr-only">Choose your account type</legend>
            <div className="grid grid-cols-2 rounded-xl bg-[#f3e9e7] p-1">
              {([{ value: "customer", label: "I'm planning a wedding", Icon: Heart }, { value: "vendor", label: "I offer services", Icon: Store }] as const).map(({ value, label, Icon }) => (
                <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)} className={`flex min-h-9 items-center justify-center gap-2 rounded-lg px-2 text-xs font-semibold transition sm:text-sm ${role === value ? "bg-primary text-white shadow-md" : "text-foreground hover:bg-white/60"}`}>
                  <Icon aria-hidden="true" className={`size-4 shrink-0 ${role === value ? "text-white" : "text-olive"}`} />{label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className="block text-xs font-medium text-foreground">Full name</label>
              <div className="relative"><UserRound aria-hidden="true" className="absolute left-4 top-4 size-4 text-olive" /><input id="full-name" name="name" type="text" autoComplete="name" placeholder="e.g. Nusrat Jahan" value={fullName} onChange={(event) => setFullName(event.target.value)} className={`${fieldClass} pl-11`} /></div>
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-foreground">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-foreground">Password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={(event) => setPassword(event.target.value)} className={fieldClass} />
            <ul aria-label="Password requirements" className="mt-1 flex flex-wrap gap-1">
              {passwordRules.map(({ label, passes }) => <li key={label} className={`rounded-full border px-2 py-0.5 text-[10px] ${passes ? "border-olive/30 bg-olive/10 text-olive" : "border-gold/30 bg-[#fbf5f3] text-muted-foreground"}`}>{passes && <Check aria-hidden="true" className="mr-1 inline size-3" />}{label}</li>)}
            </ul>
          </div>

          <div>
            <label htmlFor="profile-image" className="sr-only">Profile image, optional</label>
            <div className="flex min-h-14 items-center gap-2.5 rounded-xl border-2 border-dashed border-gold/60 bg-[#fffaf4] px-2.5 py-1.5 sm:px-3">
              {imagePreview ? <img src={imagePreview} alt="Selected profile preview" className="size-9 rounded-full object-cover" /> : <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f3e9e7] text-olive"><UserRound aria-hidden="true" className="size-4" /></span>}
              <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-foreground">Profile photo</span><span className="block text-[10px] text-muted-foreground">Optional. JPG or PNG, up to 2MB.</span>{profileImage && <span className="block truncate text-[10px] text-muted-foreground">{profileImage.name}</span>}</span>
              <label htmlFor="profile-image" className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border border-primary/70 bg-white px-2.5 text-xs font-medium text-primary transition hover:bg-blush">{imagePreview ? "Change" : <><Upload aria-hidden="true" className="mr-1 size-3.5" />Upload</>}</label>
              <input id="profile-image" name="image" type="file" accept="image/jpeg,image/png" onChange={handleImageChange} className="sr-only" />
              {imagePreview && <button type="button" aria-label="Remove profile image" onClick={() => { setProfileImage(null); setImagePreview(""); }} className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-wine"><X aria-hidden="true" className="size-3.5" /></button>}
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting || success} className="h-9 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-sm hover:bg-wine">
            {isSubmitting ? "Creating account..." : success ? "Account created" : "Create account"}
          </Button>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {success && <p role="status" className="text-sm text-olive">Your account has been created successfully.</p>}
        </form>

        <div className="my-2 flex items-center gap-3 text-[10px] text-muted-foreground"><span className="h-px flex-1 bg-gold/30" />or<span className="h-px flex-1 bg-gold/30" /></div>
        <Button type="button" variant="outline" onClick={handleGoogleSignIn} className="h-9 w-full rounded-full border-gold/50 bg-white text-xs text-wine hover:bg-secondary hover:text-wine"><span aria-hidden="true" className="font-bold text-sm">G</span>Continue with Google</Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">Already have an account? <Link href="/sign-in" className="font-semibold text-primary underline-offset-4 hover:underline">Sign in</Link></p>
      </Card>
    </main>
  );
}
