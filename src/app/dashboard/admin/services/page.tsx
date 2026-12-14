"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Check, LoaderCircle, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";
import { SERVICE_CATEGORIES } from "@/lib/constants";

type ServiceStatus = "pending" | "approved" | "rejected";
type AdminService = {
  id: string;
  vendorId: string;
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

const fieldClass = "h-11 w-full rounded-xl border border-gold/40 bg-white px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30";
const statusClass: Record<ServiceStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  approved: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-800",
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [reload, setReload] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [statusDrafts, setStatusDrafts] = useState<Record<string, ServiceStatus>>({});
  const [deleting, setDeleting] = useState<AdminService | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status !== "all") params.set("status", status);
    if (category !== "all") params.set("category", category);
    const query = params.size ? `?${params.toString()}` : "";

    apiRequest<{ services: AdminService[] }>(`/api/admin/services${query}`)
      .then((result) => {
        if (active) {
          setServices(result.services);
          setStatusDrafts({});
          setLoadError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(cause instanceof Error ? cause.message : "Could not load services.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [search, status, category, reload]);

  async function updateStatus(service: AdminService, nextStatus: ServiceStatus) {
    setBusyId(service.id);
    try {
      const result = await apiRequest<{ service: AdminService }>(`/api/admin/services/${service.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      setServices((current) => current.map((item) => item.id === service.id ? result.service : item));
      setStatusDrafts((current) => {
        const next = { ...current };
        delete next[service.id];
        return next;
      });
      toast.success(`Service ${nextStatus}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update service status.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteService() {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await apiRequest<{ message: string }>(`/api/admin/services/${deleting.id}`, { method: "DELETE" });
      setServices((current) => current.filter((service) => service.id !== deleting.id));
      setDeleting(null);
      toast.success("Service deleted.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not delete service.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Admin dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Manage services</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Review submitted listings and control their publication status.</p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-gold/25 bg-white p-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Search service name</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setIsLoading(true);
              setLoadError("");
              setSearch(event.target.value);
            }}
            placeholder="Search services"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Filter by status</span>
          <select
            value={status}
            onChange={(event) => {
              setIsLoading(true);
              setLoadError("");
              setStatus(event.target.value);
            }}
            className={fieldClass}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Filter by category</span>
          <select
            value={category}
            onChange={(event) => {
              setIsLoading(true);
              setLoadError("");
              setCategory(event.target.value);
            }}
            className={fieldClass}
          >
            <option value="all">All categories</option>
            {SERVICE_CATEGORIES.map(({ name }) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-label="Loading services">
          {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-20 animate-pulse rounded-xl bg-white/70" />)}
        </div>
      ) : loadError ? (
        <Card className="rounded-2xl border border-destructive/20 bg-white">
          <CardContent className="space-y-4 p-6">
            <p role="alert" className="text-sm text-destructive">{loadError}</p>
            <Button type="button" variant="outline" onClick={() => { setIsLoading(true); setReload((value) => value + 1); }} className="rounded-full">
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          </CardContent>
        </Card>
      ) : services.length === 0 ? (
        <Card className="rounded-2xl border border-gold/25 bg-white py-12 text-center">
          <CardContent>
            <h3 className="font-serif text-2xl text-wine">No services found</h3>
            <p className="mt-2 text-sm text-muted-foreground">Services matching these filters will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-white shadow-sm lg:overflow-visible">
          <table className="w-full min-w-[980px] table-fixed text-left text-sm lg:min-w-0">
            <colgroup>
              <col className="lg:w-[20%]" />
              <col className="lg:w-[12%]" />
              <col className="lg:w-[14%]" />
              <col className="lg:w-[11%]" />
              <col className="lg:w-[9%]" />
              <col className="lg:w-[18%]" />
              <col className="lg:w-[16%]" />
            </colgroup>
            <thead className="bg-blush/70 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="break-words px-2 py-3">Service</th>
                <th scope="col" className="break-words px-2 py-3">Vendor ID</th>
                <th scope="col" className="break-words px-2 py-3">Category</th>
                <th scope="col" className="break-words px-2 py-3">Status</th>
                <th scope="col" className="break-words px-2 py-3">Public visibility</th>
                <th scope="col" className="break-words px-2 py-3">Change status</th>
                <th scope="col" className="break-words px-2 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {services.map((service) => {
                const draft = statusDrafts[service.id] ?? service.status;
                return (
                  <tr key={service.id}>
                    <td className="min-w-0 px-3 py-4">
                      <div className="flex items-center gap-3">
                        {service.images[0] ? (
                          <Image src={service.images[0]} alt="" width={56} height={56} unoptimized className="size-14 shrink-0 rounded-lg object-cover" />
                        ) : <span aria-hidden="true" className="size-14 shrink-0 rounded-lg bg-blush" />}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground" title={service.serviceName}>{service.serviceName}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground" title={`${service.location} · ৳ ${new Intl.NumberFormat("en-BD").format(service.price)}`}>{service.location} · ৳ {new Intl.NumberFormat("en-BD").format(service.price)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 font-mono text-xs text-muted-foreground"><span className="block truncate" title={service.vendorId}>{service.vendorId}</span></td>
                    <td className="break-words px-3 py-4">{service.category}</td>
                    <td className="px-3 py-4">
                      <Badge variant="outline" className={`capitalize ${statusClass[service.status]}`}>{service.status}</Badge>
                    </td>
                    <td className="break-words px-3 py-4">{service.status === "approved" && service.isActive ? "Visible" : "Hidden"}</td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`New status for ${service.serviceName}`}
                          value={draft}
                          onChange={(event) => setStatusDrafts((current) => ({ ...current, [service.id]: event.target.value as ServiceStatus }))}
                          className="h-9 rounded-lg border border-gold/40 bg-white px-2 text-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busyId === service.id || draft === service.status}
                          onClick={() => void updateStatus(service, draft)}
                          className="rounded-full"
                        >
                          Change
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-wrap gap-2">
                        {service.status === "pending" && (
                          <>
                            <Button type="button" size="sm" disabled={busyId === service.id} onClick={() => void updateStatus(service, "approved")} className="whitespace-nowrap rounded-full bg-olive text-white hover:bg-olive/90">
                              {busyId === service.id ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Check aria-hidden="true" />} Approve
                            </Button>
                            <Button type="button" size="sm" variant="outline" disabled={busyId === service.id} onClick={() => void updateStatus(service, "rejected")} className="whitespace-nowrap rounded-full border-red-200 text-destructive hover:bg-red-50">
                              <X aria-hidden="true" /> Reject
                            </Button>
                          </>
                        )}
                        <Button type="button" size="sm" variant="destructive" disabled={busyId === service.id} onClick={() => setDeleting(service)} className="whitespace-nowrap rounded-full">
                          <Trash2 aria-hidden="true" /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {deleting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close delete confirmation" onClick={() => setDeleting(null)} className="absolute inset-0 z-0 cursor-default" />
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-service-title" className="relative z-10 w-full max-w-md rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl">
            <h3 id="delete-service-title" className="font-serif text-2xl text-wine">Delete service?</h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Delete <span className="font-semibold text-foreground">{deleting.serviceName}</span>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button type="button" variant="outline" disabled={busyId === deleting.id} onClick={() => setDeleting(null)} className="rounded-full">Cancel</Button>
              <Button type="button" variant="destructive" disabled={busyId === deleting.id} onClick={() => void deleteService()} className="rounded-full">
                {busyId === deleting.id && <LoaderCircle aria-hidden="true" className="animate-spin" />} Delete
              </Button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
