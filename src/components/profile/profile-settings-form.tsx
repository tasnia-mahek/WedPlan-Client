"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";

type ProfileRole = "admin" | "customer" | "vendor";
type ProfileSessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  businessName?: string | null;
};
type ProfileResponse = {
  user: {
    name: string;
    email: string;
    image: string | null;
    businessName: string | null;
  };
};

const fieldClass = "mt-1.5 min-h-11 w-full rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30";
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxFileSize = 5 * 1024 * 1024;

export function ProfileSettingsForm({ role }: { role: ProfileRole }) {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const user = session?.user as ProfileSessionUser | undefined;
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [businessNameDraft, setBusinessNameDraft] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewDraft, setImagePreviewDraft] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const name = nameDraft ?? user?.name ?? "";
  const businessName = businessNameDraft ?? user?.businessName ?? "";
  const imagePreview = imagePreviewDraft ?? user?.image ?? "";

  useEffect(() => () => {
    if (imagePreviewDraft?.startsWith("blob:")) URL.revokeObjectURL(imagePreviewDraft);
  }, [imagePreviewDraft]);

  function chooseImage(file: File | undefined) {
    setImageFile(null);
    if (imagePreviewDraft?.startsWith("blob:")) URL.revokeObjectURL(imagePreviewDraft);
    setImagePreviewDraft(null);
    if (!file) return;
    if (!allowedTypes.includes(file.type) || file.size > maxFileSize) {
      toast.error("Choose a JPG, PNG, or WebP image up to 5MB.");
      return;
    }
    setImageFile(file);
    setImagePreviewDraft(URL.createObjectURL(file));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || name.trim().length > 100) {
      toast.error("Name is required and must be 100 characters or fewer.");
      return;
    }
    if (role === "vendor" && businessName.trim().length > 120) {
      toast.error("Business name must be 120 characters or fewer.");
      return;
    }

    setIsSaving(true);
    try {
      let image: string | undefined;
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploaded = await apiRequest<{ url: string }>("/api/uploads/image", {
          method: "POST",
          body: formData,
        });
        image = uploaded.url;
      }

      const updates = {
        name: name.trim(),
        ...(image ? { image } : {}),
        ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
      };
      const result = await apiRequest<ProfileResponse>("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      setNameDraft(result.user.name);
      setBusinessNameDraft(result.user.businessName ?? "");
      setImageFile(null);
      setImagePreviewDraft(null);
      await refetch({ query: { disableCookieCache: true } });
      router.refresh();
      toast.success("Profile updated.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update your profile.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">{role} dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Profile settings</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Update the personal information shown on your WedPlan account.</p>
      </header>

      <Card className="rounded-3xl border border-gold/30 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-wine">Account profile</CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-4" aria-label="Loading profile settings">
              <div className="h-16 animate-pulse rounded-xl bg-blush/70" />
              <div className="h-11 animate-pulse rounded-xl bg-blush/70" />
              <div className="h-11 animate-pulse rounded-xl bg-blush/70" />
            </div>
          ) : !user ? (
            <p role="alert" className="text-sm text-destructive">Could not load your profile. Refresh the page and try again.</p>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <span className="text-sm font-semibold text-foreground">Profile image</span>
                <div className="mt-2 flex flex-col gap-4 rounded-2xl border border-gold/35 bg-blush/40 p-4 sm:flex-row sm:items-center">
                  <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-wine">
                    {imagePreview
                      ? <Image src={imagePreview} alt="Profile image preview" fill sizes="80px" unoptimized className="object-cover" />
                      : <span aria-hidden="true" className="text-xl font-semibold">{name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "W"}</span>}
                  </span>
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`${role}-profile-image`} className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 bg-white px-4 text-sm font-semibold text-wine hover:bg-secondary">
                      <Upload aria-hidden="true" className="size-4" /> Choose image
                    </label>
                    <input
                      id={`${role}-profile-image`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isSaving}
                      onChange={(event) => {
                        chooseImage(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                      className="sr-only"
                    />
                    <p className="mt-2 truncate text-xs text-muted-foreground">
                      {imageFile?.name ?? "JPG, PNG, or WebP; up to 5MB"}
                    </p>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="text-sm font-semibold text-foreground">Name</span>
                <input
                  type="text"
                  maxLength={100}
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => setNameDraft(event.target.value)}
                  className={fieldClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-foreground">Email</span>
                <input type="email" value={user.email} readOnly aria-readonly="true" className={`${fieldClass} bg-muted/50 text-muted-foreground`} />
              </label>

              {role === "vendor" && (
                <label className="block">
                  <span className="text-sm font-semibold text-foreground">Business name</span>
                  <input
                    type="text"
                    maxLength={120}
                    value={businessName}
                    onChange={(event) => setBusinessNameDraft(event.target.value)}
                    className={fieldClass}
                  />
                </label>
              )}

              <div className="flex justify-end border-t border-gold/20 pt-5">
                <Button type="submit" disabled={isSaving} className="h-11 rounded-full bg-primary px-6 text-white hover:bg-wine">
                  {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                  {isSaving ? "Saving profile..." : "Save changes"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
