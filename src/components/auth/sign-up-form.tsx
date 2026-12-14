"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Circle, Heart, Store, Upload, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { signIn, signUp } from "@/lib/auth-client";

const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string()
    .min(6, "Password must be at least 6 characters.")
    .regex(/[A-Z]/, "Password must contain an uppercase letter.")
    .regex(/[a-z]/, "Password must contain a lowercase letter."),
  role: z.enum(["customer", "vendor"]),
});

type SignUpValues = z.infer<typeof signUpSchema>;

const fieldClass = "mt-1.5 h-12 w-full rounded-full border border-gold/40 bg-white px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30";

export function SignUpForm() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "", role: "customer" },
  });
  const password = watch("password", "");
  const passwordRules = [
    { label: "At least 6 characters", valid: password.length >= 6 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter", valid: /[a-z]/.test(password) },
  ];

  function handleImageChange(file: File | undefined) {
    setFileError("");
    setImageFile(null);
    setImagePreview("");
    if (!file) return;
    if (!(["image/jpeg", "image/png"].includes(file.type))) {
      setFileError("Choose a JPG or PNG image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("The image must be 2MB or smaller.");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(typeof reader.result === "string" ? reader.result : "");
    reader.readAsDataURL(file);
  }

  async function onSubmit(values: SignUpValues) {
    setServerError("");
    if (fileError) return;

    try {
      const input = {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      } as Parameters<typeof signUp.email>[0];
      const result = await signUp.email(input);
      if (result.error) throw new Error(result.error.message || "Could not create your account.");

      toast.success("Account created");
      if (imageFile) {
        try {
          const formData = new FormData();
          formData.append("image", imageFile);
          const uploaded = await apiRequest<{ url: string }>("/api/uploads/image", {
            method: "POST",
            body: formData,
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

      router.replace(values.role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create your account.";
      setServerError(message);
      toast.error(message);
    }
  }

  async function handleGoogleSignUp() {
    setIsGoogleLoading(true);
    try {
      const result = await signIn.social({ provider: "google", callbackURL: "/dashboard" });
      if (result.error) throw new Error(result.error.message || "Google sign-up failed.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Google sign-up failed.";
      setServerError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card className="rounded-3xl border border-gold/40 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-[0.68rem] font-bold uppercase text-gold-dark">Your day, your way</p>
        <h1 className="mt-2 font-serif text-3xl text-foreground">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Start bringing your wedding plans together.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="signup-name" className="text-sm font-medium text-foreground">Full name</label>
          <div className="relative">
            <UserRound aria-hidden="true" className="absolute left-4 top-[1.15rem] size-4 text-olive" />
            <input id="signup-name" autoComplete="name" placeholder="Your full name" className={`${fieldClass} pl-11`} aria-invalid={Boolean(errors.name)} {...register("name")} />
          </div>
          {errors.name && <p className="mt-1.5 text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-email" className="text-sm font-medium text-foreground">Email</label>
          <input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" className={fieldClass} aria-invalid={Boolean(errors.email)} {...register("email")} />
          {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-password" className="text-sm font-medium text-foreground">Password</label>
          <input id="signup-password" type="password" autoComplete="new-password" placeholder="Create a password" className={fieldClass} aria-invalid={Boolean(errors.password)} {...register("password")} />
          <ul aria-label="Password requirements" className="mt-2 grid gap-1.5 sm:grid-cols-1">
            {passwordRules.map((rule) => (
              <li key={rule.label} className={`flex items-center gap-2 text-xs ${rule.valid ? "text-olive" : "text-muted-foreground"}`}>
                {rule.valid ? <Check aria-hidden="true" className="size-3.5" /> : <Circle aria-hidden="true" className="size-3" />}
                {rule.label}
              </li>
            ))}
          </ul>
          {errors.password && <p className="mt-1.5 text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div>
          <label htmlFor="signup-image" className="text-sm font-medium text-foreground">Profile image <span className="font-normal text-muted-foreground">(optional)</span></label>
          <div className="mt-1.5 flex items-center gap-3 rounded-2xl border border-gold/40 bg-blush/60 p-3">
            {imagePreview ? <img src={imagePreview} alt="Profile preview" className="size-12 rounded-full object-cover" /> : <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-olive"><Upload aria-hidden="true" className="size-4" /></span>}
            <input id="signup-image" type="file" accept="image/jpeg,image/png" className="min-w-0 flex-1 text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-xs file:font-semibold file:text-wine" onChange={(event) => handleImageChange(event.target.files?.[0])} />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, up to 2MB</p>
          {fileError && <p className="mt-1.5 text-xs text-destructive">{fileError}</p>}
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-foreground">I’m joining as a</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {([
              { value: "customer", label: "Customer", Icon: Heart },
              { value: "vendor", label: "Vendor", Icon: Store },
            ] as const).map(({ value, label, Icon }) => {
              const selected = watch("role") === value;
              return (
                <button key={value} type="button" aria-pressed={selected} onClick={() => setValue("role", value, { shouldValidate: true })} className={`flex h-14 items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${selected ? "border-primary bg-blush text-wine" : "border-gold/40 bg-white text-muted-foreground hover:bg-blush/60"}`}>
                  <Icon aria-hidden="true" className="size-4" />{label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {serverError && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{serverError}</p>}
        <Button type="submit" disabled={isSubmitting || isGoogleLoading} className="h-12 w-full rounded-full bg-primary text-white hover:bg-wine">
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <Button type="button" variant="outline" disabled={isSubmitting || isGoogleLoading} onClick={handleGoogleSignUp} className="h-12 w-full rounded-full border-gold/50 text-wine hover:bg-blush">
        <span aria-hidden="true" className="font-bold text-base">G</span>{isGoogleLoading ? "Connecting..." : "Continue with Google"}
      </Button>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/sign-in" className="font-semibold text-primary underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </Card>
  );
}