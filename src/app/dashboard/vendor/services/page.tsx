"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { SERVICE_CATEGORIES } from "@/lib/constants";

type ServiceStatus = "pending" | "approved" | "rejected";
type VendorService = {
  id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  createdAt: string;
};

const fieldClass = "mt-1.5 min-h-10 w-full rounded-xl border border-gold/40 bg-white px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30";
const statusClass: Record<ServiceStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  approved: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-800",
};

export default function VendorServicesPage() {
  const [services, setServices] = useState<VendorService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [viewing, setViewing] = useState<VendorService | null>(null);
  const [editing, setEditing] = useState<VendorService | null>(null);
  const [deleting, setDeleting] = useState<VendorService | null>(null);

  const fetchServices = useCallback(() => apiRequest<{ services: VendorService[] }>("/api/vendor/services"), []);

  const loadServices = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const result = await fetchServices();
      setServices(result.services);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load your services.";
      setLoadError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchServices]);

  useEffect(() => {
    let active = true;
    fetchServices()
      .then((result) => {
        if (active) setServices(result.services);
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "Could not load your services.";
        if (active) setLoadError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [fetchServices]);

  async function toggleAvailability(service: VendorService) {
    setBusyId(service.id);
    try {
      const result = await apiRequest<{ service: VendorService }>(`/api/vendor/services/${service.id}/availability`, {
        method: "PATCH",
      });
      setServices((current) => current.map((item) => item.id === service.id ? result.service : item));
      toast.success(result.service.isActive ? "Service is now available." : "Service is now unavailable.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update availability.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteService() {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await apiRequest<{ message: string }>(`/api/vendor/services/${deleting.id}`, { method: "DELETE" });
      setServices((current) => current.filter((service) => service.id !== deleting.id));
      toast.success("Service deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the service.");
    } finally {
      setBusyId("");
    }
  }

  function handleUpdated(service: VendorService) {
    setServices((current) => current.map((item) => item.id === service.id ? service : item));
    setEditing(null);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Vendor dashboard</p>
          <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">My services</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage your listings and their availability.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/vendor/add-service" />} className="h-10 w-fit rounded-full bg-primary px-4 text-white hover:bg-wine">
          <Plus aria-hidden="true" /> Add service
        </Button>
      </header>

      <p className="rounded-xl border border-gold/25 bg-white/70 px-4 py-3 text-sm text-muted-foreground">
        Rejected services are hidden from customers. Editing a rejected service sends it back for review.
      </p>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading services">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-white/70" />)}
        </div>
      ) : loadError ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => { setIsLoading(true); void loadServices(); }} className="rounded-full">Try again</Button>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <Card className="rounded-3xl border border-gold/30 bg-white py-12 text-center">
          <CardContent>
            <h3 className="font-serif text-2xl text-wine">No services yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Add your first listing to start sharing your work.</p>
            <Button nativeButton={false} render={<Link href="/dashboard/vendor/add-service" />} className="mt-5 h-10 rounded-full bg-primary px-5 text-white hover:bg-wine">
              <Plus aria-hidden="true" /> Add your first service
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isBusy={busyId === service.id}
              onView={() => setViewing(service)}
              onEdit={() => setEditing(service)}
              onDelete={() => setDeleting(service)}
              onToggle={() => void toggleAvailability(service)}
            />
          ))}
        </div>
      )}

      {viewing && <ServiceDetailsDialog service={viewing} onClose={() => setViewing(null)} />}
      {editing && <EditServiceDialog service={editing} onClose={() => setEditing(null)} onUpdated={handleUpdated} />}
      {deleting && (
        <Dialog title="Delete service?" onClose={() => setDeleting(null)}>
          <p className="text-sm leading-6 text-muted-foreground">
            Delete <span className="font-semibold text-foreground">{deleting.serviceName}</span>? This cannot be undone. Services with pending or accepted bookings cannot be deleted.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="outline" disabled={busyId === deleting.id} onClick={() => setDeleting(null)} className="rounded-full">Cancel</Button>
            <Button type="button" variant="destructive" disabled={busyId === deleting.id} onClick={() => void deleteService()} className="rounded-full">
              {busyId === deleting.id ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Trash2 aria-hidden="true" />}
              Delete
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  );
}

function ServiceCard({
  service,
  isBusy,
  onView,
  onEdit,
  onDelete,
  onToggle,
}: {
  service: VendorService;
  isBusy: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <Card className="overflow-hidden rounded-2xl border border-gold/25 bg-white shadow-sm">
      <div className="relative h-44 bg-blush">
        {service.images[0] && <Image src={service.images[0]} alt={service.serviceName} fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized className="object-cover" />}
        <Badge variant="outline" className={`absolute left-3 top-3 capitalize ${statusClass[service.status]}`}>{service.status}</Badge>
      </div>
      <CardContent className="space-y-4 p-4">
        <div>
          <h3 className="truncate font-serif text-xl text-wine">{service.serviceName}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{service.category}</p>
          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-foreground">{formatPrice(service.price)}</span>
            <span className="truncate text-muted-foreground">{service.location}</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-blush/60 px-3 py-2">
          <span className="text-sm font-medium text-foreground">Available to customers</span>
          <button
            type="button"
            role="switch"
            aria-checked={service.isActive}
            aria-label={`${service.isActive ? "Disable" : "Enable"} ${service.serviceName}`}
            disabled={isBusy}
            onClick={onToggle}
            className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-50 ${service.isActive ? "bg-olive" : "bg-gray-300"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${service.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button type="button" variant="outline" onClick={onView} className="rounded-xl border-gold/40 text-wine">View</Button>
          <Button type="button" variant="outline" onClick={onEdit} className="rounded-xl border-gold/40 text-wine"><Pencil aria-hidden="true" /> Edit</Button>
          <Button type="button" variant="outline" onClick={onDelete} className="rounded-xl border-red-200 text-destructive hover:bg-red-50"><Trash2 aria-hidden="true" /> Delete</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceDetailsDialog({ service, onClose }: { service: VendorService; onClose: () => void }) {
  return (
    <Dialog title={service.serviceName} onClose={onClose}>
      <div className="grid gap-3 sm:grid-cols-2">
        {service.images.map((image, index) => (
          <div key={`${image}-${index}`} className="relative h-40 overflow-hidden rounded-xl bg-blush">
            <Image src={image} alt={`${service.serviceName} image ${index + 1}`} fill sizes="(max-width: 640px) 100vw, 50vw" unoptimized className="object-cover" />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={`capitalize ${statusClass[service.status]}`}>{service.status}</Badge>
        <Badge variant="outline" className="border-gold/30 bg-blush/50 text-wine">{service.isActive ? "Available" : "Unavailable"}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <Detail label="Category" value={service.category} />
        <Detail label="Price" value={formatPrice(service.price)} />
        <Detail label="Location" value={service.location} />
        <Detail label="Created" value={new Date(service.createdAt).toLocaleDateString()} />
        <div className="sm:col-span-2"><Detail label="Description" value={service.description} /></div>
      </dl>
    </Dialog>
  );
}

function EditServiceDialog({
  service,
  onClose,
  onUpdated,
}: {
  service: VendorService;
  onClose: () => void;
  onUpdated: (service: VendorService) => void;
}) {
  const [values, setValues] = useState({
    serviceName: service.serviceName,
    category: service.category,
    description: service.description,
    price: String(service.price),
    location: service.location,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(values.price);
    if (!values.serviceName.trim() || values.serviceName.trim().length > 100
      || !SERVICE_CATEGORIES.some((item) => item.name === values.category)
      || !values.description.trim() || values.description.trim().length > 3000
      || !Number.isFinite(price) || price <= 0
      || !values.location.trim() || values.location.trim().length > 120) {
      setError("Enter valid service details. Price must be greater than zero.");
      return;
    }
    if (files.length > 5 || files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Choose up to 5 JPG, PNG, or WebP images under 5MB each.");
      return;
    }
    void save(price);
  }

  async function save(price: number) {
    setIsSaving(true);
    setError("");
    try {
      let images = service.images;
      if (files.length > 0) {
        images = [];
        for (const file of files) {
          const formData = new FormData();
          formData.append("image", file);
          const result = await apiRequest<{ url: string }>("/api/uploads/image", { method: "POST", body: formData });
          images.push(result.url);
        }
      }
      const result = await apiRequest<{ service: VendorService }>(`/api/vendor/services/${service.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, price, images }),
      });
      toast.success("Service updated.");
      onUpdated(result.service);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not update the service.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog title="Edit service" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <EditField label="Service Name">
          <input id="edit-servicename" maxLength={100} value={values.serviceName} onChange={(event) => setValues((current) => ({ ...current, serviceName: event.target.value }))} className={fieldClass} />
        </EditField>
        <EditField label="Category">
          <select id="edit-category" value={values.category} onChange={(event) => setValues((current) => ({ ...current, category: event.target.value }))} className={fieldClass}>
            {SERVICE_CATEGORIES.map(({ name }) => <option key={name}>{name}</option>)}
          </select>
        </EditField>
        <EditField label="Description">
          <textarea id="edit-description" rows={4} maxLength={3000} value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} className={`${fieldClass} resize-y`} />
        </EditField>
        <div className="grid gap-4 sm:grid-cols-2">
          <EditField label="Price">
            <input id="edit-price" type="number" min="0.01" step="0.01" value={values.price} onChange={(event) => setValues((current) => ({ ...current, price: event.target.value }))} className={fieldClass} />
          </EditField>
          <EditField label="Location">
            <input id="edit-location" maxLength={120} value={values.location} onChange={(event) => setValues((current) => ({ ...current, location: event.target.value }))} className={fieldClass} />
          </EditField>
        </div>
        <div>
          <label htmlFor="edit-images" className="text-sm font-semibold">Replace images <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="edit-images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-blush file:px-3 file:py-2 file:text-xs file:font-semibold file:text-wine" />
          {files.length ? <p className="mt-1 text-xs text-muted-foreground">{files.length} new image(s) will replace the current images.</p> : <p className="mt-1 text-xs text-muted-foreground">{service.images.length} current image(s) will be kept.</p>}
        </div>
        {error && <p role="alert" className="rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-gold/20 pt-4">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose} className="rounded-full">Cancel</Button>
          <Button type="submit" disabled={isSaving} className="rounded-full bg-primary px-5 text-white hover:bg-wine">
            {isSaving && <LoaderCircle aria-hidden="true" className="animate-spin" />} Save changes
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function Dialog({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 z-0 cursor-default" />
      <section role="dialog" aria-modal="true" aria-label={title} className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold/30 bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h3 className="font-serif text-2xl text-wine">{title}</h3>
          <Button type="button" size="icon" variant="ghost" aria-label="Close dialog" onClick={onClose} className="shrink-0 rounded-full text-wine"><X aria-hidden="true" /></Button>
        </div>
        {children}
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-foreground">{value}</dd></div>;
}

function EditField({ label, children }: { label: string; children: React.ReactNode }) {
  const id = `edit-${label.toLowerCase().replaceAll(" ", "")}`;
  return <div><label htmlFor={id} className="text-sm font-semibold">{label}</label>{children}</div>;
}

function formatPrice(price: number) {
  return `৳ ${new Intl.NumberFormat("en-BD").format(price)}`;
}
