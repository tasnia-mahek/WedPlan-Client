"use client";

import { useEffect, useState } from "react";
import { Eye, LoaderCircle, LockKeyhole, RefreshCw, Unlock, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api-client";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "admin" | "vendor" | "customer";
  isBlocked: boolean;
  businessName: string | null;
  createdAt: string | null;
};

const fieldClass = "h-11 w-full rounded-xl border border-gold/40 bg-white px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [reload, setReload] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (role !== "all") params.set("role", role);
    const query = params.size ? `?${params.toString()}` : "";

    apiRequest<{ users: AdminUser[] }>(`/api/admin/users${query}`)
      .then((result) => {
        if (active) {
          setUsers(result.users);
          setLoadError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(cause instanceof Error ? cause.message : "Could not load users.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [search, role, reload]);

  async function viewUser(id: string) {
    setSelectedId(id);
    setSelectedUser(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const result = await apiRequest<{ user: AdminUser }>(`/api/admin/users/${id}`);
      setSelectedUser(result.user);
    } catch (cause) {
      setDetailError(cause instanceof Error ? cause.message : "Could not load user details.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function setBlocked(user: AdminUser) {
    const nextBlocked = !user.isBlocked;
    setBusyId(user.id);
    try {
      const action = nextBlocked ? "block" : "unblock";
      const result = await apiRequest<{ user: AdminUser }>(`/api/admin/users/${user.id}/${action}`, { method: "PATCH" });
      setUsers((current) => current.map((item) => item.id === user.id ? result.user : item));
      setSelectedUser((current) => current?.id === user.id ? result.user : current);
      toast.success(nextBlocked ? "User blocked." : "User unblocked.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update the user's access.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Admin dashboard</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Manage users</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Search registered accounts, review details, and manage access.</p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-gold/25 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_13rem]">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Search name or email</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setIsLoading(true);
              setLoadError("");
              setSearch(event.target.value);
            }}
            placeholder="Search users"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Filter by role</span>
          <select
            value={role}
            onChange={(event) => {
              setIsLoading(true);
              setLoadError("");
              setRole(event.target.value);
            }}
            className={fieldClass}
          >
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="vendor">Vendor</option>
            <option value="customer">Customer</option>
          </select>
        </label>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-label="Loading users">
          {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-white/70" />)}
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
      ) : users.length === 0 ? (
        <Card className="rounded-2xl border border-gold/25 bg-white py-12 text-center">
          <CardContent>
            <h3 className="font-serif text-2xl text-wine">No users found</h3>
            <p className="mt-2 text-sm text-muted-foreground">Try a different search or role filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/25 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-blush/70 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">User</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Access</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-foreground">{user.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{user.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant="outline" className="capitalize border-gold/40 bg-blush/40 text-wine">{user.role}</Badge>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant="outline" className={user.isBlocked ? "border-red-300 bg-red-50 text-red-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}>
                      {user.isBlocked ? "Blocked" : "Active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => void viewUser(user.id)} className="rounded-full">
                        <Eye aria-hidden="true" /> View
                      </Button>
                      <Button
                        type="button"
                        variant={user.isBlocked ? "outline" : "destructive"}
                        disabled={busyId === user.id}
                        onClick={() => void setBlocked(user)}
                        className="rounded-full"
                      >
                        {busyId === user.id ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : user.isBlocked ? <Unlock aria-hidden="true" /> : <LockKeyhole aria-hidden="true" />}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-wine/45 p-4 backdrop-blur-sm">
          <button type="button" aria-label="Close user details" onClick={() => setSelectedId("")} className="absolute inset-0 z-0 cursor-default" />
          <section role="dialog" aria-modal="true" aria-label="User details" className="relative z-10 w-full max-w-lg rounded-3xl border border-gold/30 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-dark">Account details</p>
                <h3 className="mt-1 font-serif text-2xl text-wine">User details</h3>
              </div>
              <Button type="button" size="icon" variant="ghost" aria-label="Close user details" onClick={() => setSelectedId("")} className="shrink-0 rounded-full text-wine">
                <X aria-hidden="true" />
              </Button>
            </div>
            {detailLoading ? (
              <div className="mt-6 space-y-3" aria-label="Loading user details">
                <div className="h-5 animate-pulse rounded bg-blush" />
                <div className="h-5 animate-pulse rounded bg-blush" />
                <div className="h-5 animate-pulse rounded bg-blush" />
              </div>
            ) : detailError ? (
              <p role="alert" className="mt-6 text-sm text-destructive">{detailError}</p>
            ) : selectedUser ? (
              <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                <Detail label="Name" value={selectedUser.name} />
                <Detail label="Email" value={selectedUser.email} />
                <Detail label="Role" value={selectedUser.role} />
                <Detail label="Access" value={selectedUser.isBlocked ? "Blocked" : "Active"} />
                {selectedUser.businessName && <Detail label="Business name" value={selectedUser.businessName} />}
                <Detail label="Joined" value={formatDate(selectedUser.createdAt)} />
              </dl>
            ) : null}
          </section>
        </div>
      )}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-foreground">{value}</dd>
    </div>
  );
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}
