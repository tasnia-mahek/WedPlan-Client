"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, ApiError } from "@/lib/api-client";
import { SERVICE_CATEGORIES } from "@/lib/constants";

type SelectedImage = { file: File; preview: string };
type ServiceField = "serviceName" | "category" | "description" | "price" | "location" | "images";
type FieldErrors = Partial<Record<ServiceField, string>>;

const fieldClass = "mt-1.5 min-h-11 w-full rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30";
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxFileSize = 5 * 1024 * 1024;

export default function VendorAddServicePage() {
  const router = useRouter();
  const [values, setValues] = useState({
    serviceName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [planLimitHit, setPlanLimitHit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => () => {
    images.forEach(({ preview }) => URL.revokeObjectURL(preview));
  }, [images]);

  function updateField(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setServerError("");
    setPlanLimitHit(false);
  }

  function handleImageSelection(fileList: FileList | null) {
    if (!fileList?.length) return;
    const files = Array.from(fileList);

    if (images.length + files.length > 5) {
      toast.error("Add no more than 5 images.");
      return;
    }
    const invalid = files.find((file) => !allowedTypes.includes(file.type) || file.size > maxFileSize);
    if (invalid) {
      toast.error(`${invalid.name}: choose a JPG, PNG, or WebP image up to 5MB.`);
      return;
    }

    setImages((current) => [
      ...current,
      ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
    setFieldErrors((current) => ({ ...current, images: undefined }));
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setFieldErrors((current) => ({ ...current, images: undefined }));
  }

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    if (!values.serviceName.trim()) errors.serviceName = "Enter a service name.";
    else if (values.serviceName.trim().length > 100) errors.serviceName = "Use 100 characters or fewer.";
    if (!SERVICE_CATEGORIES.some((category) => category.name === values.category)) errors.category = "Choose a category.";
    if (!values.description.trim()) errors.description = "Enter a description.";
    else if (values.description.trim().length > 3000) errors.description = "Use 3000 characters or fewer.";
    const price = Number(values.price);
    if (!values.price || !Number.isFinite(price) || price <= 0) errors.price = "Enter a price greater than zero.";
    if (!values.location.trim()) errors.location = "Enter a location.";
    else if (values.location.trim().length > 120) errors.location = "Use 120 characters or fewer.";
    if (images.length < 1 || images.length > 5) errors.images = "Add between 1 and 5 images.";
    setFieldErrors(errors);
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");
    setPlanLimitHit(false);
    if (Object.keys(validate()).length > 0) return;

    setIsSubmitting(true);
    try {
      const imageUrls: string[] = [];
      for (const { file } of images) {
        const formData = new FormData();
        formData.append("image", file);
        const uploaded = await apiRequest<{ url: string }>("/api/uploads/image", {
          method: "POST",
          body: formData,
        });
        imageUrls.push(uploaded.url);
      }

      await apiRequest("/api/vendor/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceName: values.serviceName.trim(),
          category: values.category,
          description: values.description.trim(),
          price: Number(values.price),
          location: values.location.trim(),
          images: imageUrls,
        }),
      });

      toast.success("Service submitted for review.");
      router.replace("/dashboard/vendor/services");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not submit the service.";
      setServerError(message);
      if (error instanceof ApiError) {
        setFieldErrors((current) => ({ ...current, ...error.fieldErrors }));
        setPlanLimitHit(error.status === 403 && message.toLowerCase().includes("free plan"));
      }
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Vendor dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Add a service</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Share the details customers need to discover your wedding service.</p>
      </header>

      <Card className="rounded-3xl border border-gold/30 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-wine">Service details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field label="Service Name" error={fieldErrors.serviceName}>
              <input id="serviceName" name="serviceName" maxLength={100} value={values.serviceName} onChange={(event) => updateField("serviceName", event.target.value)} className={fieldClass} aria-invalid={Boolean(fieldErrors.serviceName)} />
            </Field>

            <Field label="Category" error={fieldErrors.category}>
              <select id="category" name="category" value={values.category} onChange={(event) => updateField("category", event.target.value)} className={fieldClass} aria-invalid={Boolean(fieldErrors.category)}>
                <option value="">Select a category</option>
                {SERVICE_CATEGORIES.map(({ name }) => <option key={name} value={name}>{name}</option>)}
              </select>
            </Field>

            <Field label="Description" error={fieldErrors.description}>
              <textarea id="description" name="description" rows={5} maxLength={3000} value={values.description} onChange={(event) => updateField("description", event.target.value)} className={`${fieldClass} resize-y`} aria-invalid={Boolean(fieldErrors.description)} />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Price" error={fieldErrors.price}>
                <input id="price" name="price" type="number" min="0.01" step="0.01" value={values.price} onChange={(event) => updateField("price", event.target.value)} className={fieldClass} aria-invalid={Boolean(fieldErrors.price)} />
              </Field>
              <Field label="Location" error={fieldErrors.location}>
                <input id="location" name="location" maxLength={120} value={values.location} onChange={(event) => updateField("location", event.target.value)} className={fieldClass} aria-invalid={Boolean(fieldErrors.location)} />
              </Field>
            </div>

            <div>
              <label htmlFor="service-images" className="text-sm font-semibold text-foreground">Service images</label>
              <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, or WebP; up to 5MB each and 5 images total.</p>
              <label htmlFor="service-images" className="mt-3 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gold/50 bg-blush/40 p-4 text-center hover:bg-blush/70">
                <Upload aria-hidden="true" className="size-5 text-wine" />
                <span className="mt-2 text-sm font-semibold text-wine">Choose image files</span>
                <input id="service-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={images.length >= 5 || isSubmitting} onChange={(event) => { handleImageSelection(event.target.files); event.target.value = ""; }} className="sr-only" />
              </label>
              {fieldErrors.images && <p className="mt-1.5 text-xs text-destructive">{fieldErrors.images}</p>}
              {images.length > 0 && (
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map(({ file, preview }, index) => (
                    <li key={`${file.name}-${index}`} className="relative overflow-hidden rounded-xl border border-gold/30">
                      <Image src={preview} alt={`Preview: ${file.name}`} width={240} height={160} unoptimized className="h-28 w-full object-cover" />
                      <span className="block truncate px-2 py-1.5 text-xs text-muted-foreground">{file.name}</span>
                      <button type="button" onClick={() => removeImage(index)} aria-label={`Remove ${file.name}`} className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white/90 text-wine shadow">
                        <X aria-hidden="true" className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {serverError && (
              <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                {serverError}
                {planLimitHit && <p className="mt-1"><Link href="/dashboard/vendor/subscription" className="font-semibold underline underline-offset-2">Upgrade to Premium</Link> for unlimited active services.</p>}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-gold/20 pt-5 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => router.back()} className="h-11 rounded-full border-gold/40 px-5 text-wine">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 rounded-full bg-primary px-6 text-white hover:bg-wine">
                {isSubmitting ? <><LoaderCircle aria-hidden="true" className="animate-spin" /> Uploading and saving...</> : "Submit for review"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const id = label === "Service Name" ? "serviceName" : label.toLowerCase();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
